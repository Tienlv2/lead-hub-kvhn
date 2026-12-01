# Bàn giao: Thăng Long Hub v4 (cập nhật 30/11/2026, 00:45)

File này để một phiên Claude mới (hoặc thành viên đội) nắm đủ bối cảnh và làm tiếp. **Không chứa** khóa API, mật khẩu, link tải dữ liệu hay dữ liệu khách. Mọi thứ đó chỉ nằm trên laptop đội.

Cách dùng với phiên Claude mới: chọn repo `tienlv2/lead-hub-kvhn` và môi trường **lead-hub-kvhn** (cho phép gọi `chungket.aithucchien.ftel.info` và `api.chungket.aithucchien.ftel.info`), rồi nhắn: *"Đọc hub4/BAN_GIAO.md rồi làm tiếp"*.

## 1. Cuộc thi và mốc thời gian

- Chung kết AI Thực chiến 2026, hạng mục nhóm, đội Khu vực Hà Nội (tài khoản đội trên cổng BTC: `ha-noi`).
- **Ghi nhận kết quả: 06:00 30/11 → 10:00 03/12/2026.** Nộp bài và chốt số cùng lúc 10:00 03/12 (trễ bị trừ 10 điểm mỗi 10 phút).
- Chấm: BGK nghiệp vụ 30% + BGK công nghệ 30% + Hiệu quả AI thực chiến 40% (kinh doanh 40, credit 50, tuân thủ 10). Công thức đã cài trong `lib/core.js → btcScore`, khớp Guideline.
- Trình bày tối đa 10 phút, Q&A 10 phút, tối đa 15 slide nội dung. Slide: `slide_chung_ket.html` (5 câu hỏi BTC).
- Tài liệu BTC (Đầu bài, Guideline, file mẫu, Câu hỏi BTC) ở thư mục Google Drive của đội; đã đối chiếu xong.

## 2. Trạng thái hệ thống (main = `288107a`, PR #10 → #17 đã gộp)

| Hạng mục | Trạng thái |
|---|---|
| Bản demo GitHub Pages `index_4.html` | Chạy, dữ liệu giả lập; đây là link nộp BGK |
| Chạy thật trên laptop (`node hub4/server.js`, `start-windows.bat`) | Đã chạy trên laptop Chỉ huy; LLM thật, API nghiệp vụ thật |
| Kiến trúc 6 tầng, Bản đồ AI Agent, Sơ đồ quản trị (đồng bộ slide câu 4) | Xong, số liệu sống |
| Đấu nối API BTC (bảng trong `README.md`) | Xong, đã gọi thử API thật: LLM, Cus360, order-detail, pages, fb/pages, submissions |
| Chatbot Fanpage, theo dõi và tạm dừng chiến dịch Zalo, nút Báo sai | Xong |
| Chống chèn lệnh vào AI, tên tài khoản ngắn (TienLv2…) | Xong |
| Luật chấm DW2 khớp file thật HNI.xlsx | Xong (PR #17) |

Lỗi lớn đã sửa trong phiên trước (để không lặp lại):
- `act()` vẽ lại trang trước khi đọc form → Áp dụng, Lưu cài đặt, Tạo đợt không nhận giá trị mới (PR #14).
- `GET team/submissions` chỉ cho `page_size` ≤ 100 (PR #13).
- Business API luôn HTTP 200: phải đọc `status` trong body (200/201/202), lỗi nằm ở `set_attributes.error.details` (PR #13, #16).
- Áp dụng chế độ Thật giờ ghi vào `hub4/.env` (`LLM_MODE`, `BIZ_MODE`) (PR #15).

## 3. Dữ liệu thật HNI.xlsx (chỉ số tổng hợp)

- 20.083 khách, sheet `Sheet1`, 45 cột. **71% khách (14.256) để trống hầu hết cột chi tiết** (CSAT, modem, camera, liên hệ): đặc điểm dữ liệu.
- Khác file mẫu BTC (đã xử lý trong `lib/core.js`):
  - `CON_HAS_PLAN_OUT` ghi **Có/Không** (mẫu ghi Cao/Trung bình) → "Có" = dự báo rời mạng cao.
  - `CON_NET_OUT_DATE` là **số ngày Excel** (40574–46251) → `isoDate()`.
  - Không có `CUS_CAM_DEVICE`; có **`CUS_CAM_INTENT`** (2–8, mức quan tâm camera) → cộng điểm từ mức 4.
  - Có hạng **DIAMOND**; có **`CNT_COMPLAIN_REQ`** (60 khách ≥1 → loại khỏi bán, chuyển DVKH); 199 khách "Ngưng vì lý do thanh toán" → tín hiệu khôi phục.
  - Cột mới chưa dùng: `FPLAY_SERVICE_TELEVISION`, `FPL_CUS_TYPE`, `FPL_NUM_DEVICE`, `CURR_NET/PAY/CAM`, `PAST_NET/PAY/CAM`.
- Kết quả chấm sau sửa: đủ điều kiện **≈ 4.179**; Play 1.936 · Camera 1.023 · Wi-Fi 7 1.023 · **Giữ chân 197**; đợt đầu 150 khách điểm 62–93.
- Muốn xem lại cấu trúc dữ liệu: trang **Nguồn dữ liệu và đấu nối → Hồ sơ giá trị cột** (không có PII). **Không gửi file dữ liệu cho Claude** (Guideline IV.3).

## 4. Việc còn chờ

1. **SOP Zalo OA, Fanpage:** `tienlv2@fpt.com` có trên SOP nhưng **0 Zalo OA, 0 Fanpage** (đã gọi API thật). Đang hỏi mentor/BTC email nào được gán OA, Fanpage. Có email đúng → Cài đặt → Lưu → **Lấy page từ SOP** → thử Zalo tới số thành viên, xem `@gender` hiển thị đúng chưa. Trong lúc chờ: chỉ dùng **Chỉ giao sale gọi điện**.
2. **Nạp lại HNI.xlsx** trên laptop sau khi cập nhật bản #17; kiểm tra đủ điều kiện ≈ 4.179, giữ chân 197.
3. **Tài khoản 8 người:** Chỉ huy đặt mật khẩu ban đầu ở Quản trị, mỗi người đổi ngay.
4. **Sale dùng điện thoại:** `.env` đặt `HOST=0.0.0.0` và **bắt buộc** `ACCESS_PIN`.
5. **03/12 10:00:** điền 11 ô `KQ` cuối `slide_chung_ket.html` (phân tích, tiếp cận, lead, đơn, CR, doanh thu, credit, credit/đơn, token/đơn, lỗi, chặn). Dùng **Bảng điểm BTC → Xuất số liệu cho slide → Sao chép dòng KQ**, rồi thay dòng `var KQ = …` cuối slide. Token/đơn chỉ đếm lượt gọi trong giờ thi (`llm.cTok`, ghi từ bản này trở đi; state cũ thì lấy tổng token).
6. Credit: trần mặc định giờ là 10,5 USD (máy đã có state cũ vẫn giữ 12: vào trang Credit đặt lại 10,5). Tiêu nhiều mở trần cao hơn nhưng làm giảm E2 (đơn/USD); tối 02/12 xem **Bảng điểm BTC → So sánh bậc 2 và bậc 3** để quyết dừng ~$5–6 hay lên $10. Không tạo lượt gọi vô nghĩa (Guideline cấm).
7. Gửi lead: mặc định "Quan tâm hoặc đồng ý". Có thêm lựa chọn "Quan tâm, đồng ý hoặc hẹn gọi lại". Khách khiếu nại không bao giờ bị gửi số (kể cả chế độ "mọi khách nghe máy").

## 5. Quy tắc an toàn (bắt buộc)

- Không đẩy `hub4/.env`, `hub4/data/`, file HNI.xlsx lên GitHub (đã có trong `.gitignore`). Không dùng "Upload files" trên GitHub.
- Không dán khóa API, mật khẩu cổng BTC, link S3 vào chat hay vào repo. Khóa API lấy ở cổng BTC → API & LLM → Sao chép; **không bấm "Tạo khóa mới"** (khóa cũ ngừng ngay).
- Repo để **Public tới hết 03/12** (GitHub Pages gói miễn phí cần Public để link demo chạy). Đã quét: không có khóa, mật khẩu; số điện thoại trong repo đều là số giả lập. Sau 03/12 có thể chuyển Private.
- Sau 03/12: xóa HNI.xlsx khỏi laptop (Tải xuống, `hub4/data`).

## 6. Quy trình làm việc đã thống nhất

- Mỗi thay đổi: nhánh mới → PR → **chỉ gộp khi Chỉ huy trả lời "gộp"** → chờ GitHub Pages dựng xong.
- Sửa giao diện: chỉ sửa `hub4/web/*`, `hub4/lib/*`, `assets_v4/*.js`, rồi chạy `node hub4/build.js` để ghép ra `index_4.html` (commit cả hai).
- Kiểm thử trước khi mở PR:
  - Giao diện: Playwright mở `index_4.html` (đặt `sessionStorage.tlh4_uid='u1'`, `tlh4_hi='1'`), duyệt 15 trang ở iPhone 13 / 820px / 1440px, vai trò `u1` (Chỉ huy) và `u2` (Sale), không lỗi JS, không tràn ngang.
  - Server: chép `hub4` sang thư mục tạm (đừng chạy trên `hub4/data` thật), tạo `data/state.json` có mật khẩu thử, chạy `PORT=8790 node server.js`, thử đăng nhập, tải xlsx, phân quyền 403, tạo đợt, soạn, duyệt, giao sale, gọi, gửi số, chatbot, chiến dịch.
  - Gọi API thật trong container cần `NODE_USE_ENV_PROXY=1 NODE_EXTRA_CA_CERTS=/root/.ccr/ca-bundle.crt`.
- Cập nhật laptop: đóng cửa sổ đen → Code → Download ZIP → giải nén thư mục mới → chép `hub4\data` và `hub4\.env` sang → `start-windows`.

## 7. Đội và vai trò (tên tài khoản)

TienLv2 (Chỉ huy, toàn quyền) · VanTh2 (dữ liệu, tạo đợt) · ThuyLt17 (DVKH, duyệt nội dung) · LocPt9 (kỹ thuật, máy chủ chính) · ThangCv (sale, cùng vận hành máy chủ) · QuyenNt79, HangNtt22, CuongDh14 (sale). Liên hệ BTC về dữ liệu/API: anh HungAM, chị ChauLN.

## 8. Tự động hóa toàn trình (bản 30/11)

Cài đặt vận hành → **Tự động hóa toàn trình: Bật** (mặc định bật). Người giữ 3 việc: **duyệt mẫu tin, gọi điện, nhập mã đơn**. DW tự nối các chặng còn lại:
- VanTh2 tạo đợt → **DW3 tự soạn** mẫu tin → ThuyLt17 duyệt → đủ mẫu thì **DW6 tự giao sale** (DW4 gửi Zalo nếu đã có OA, chưa có thì chỉ giao gọi điện).
- DW6 giao **theo lô 6 khách/người**; gọi xong lô thì tự được giao thêm. SLA tính từ lúc giao lô.
- Mỗi phút (server): DW5 **soạn sẵn 2 kịch bản** cho khách sắp gọi của mỗi người (giờ thi, 7:00–21:00, dừng khi chạm mức cảnh báo credit); DW8 **tự đồng bộ BTC 15 phút/lần**; đợt đang gọi xử lý ≥ 70% thì **DW2 tự mở đợt mới** (7:00–19:00).
- DW7: kịch bản cho sale chỉ **cảnh báo** con số, thông số (không bắt soạn lại, tiết kiệm credit); gợi ý trả lời nhắc nhà mạng khác thì DW5 **viết lại 1 lần** rồi mới chuyển người.
- Sửa lỗi DW7 bắt nhầm "nguyên", "nguồn", "nguyện" là tục tĩu (so khớp nguyên từ).
- Điện thoại: Bàn chốt đơn hiện khách đang gọi lên đầu, hàng đợi xuống dưới.

## 9. Theo biên bản họp và trả lời của mentor 30/11

Đã chốt với BTC:
- Không có API tạo Lead hay cập nhật chăm sóc trên SOP: làm tay hoặc bằng script.
- Lead hợp lệ: làm 1 trong 2 (Lead SOP hoặc gửi số qua API của cổng thi), ưu tiên SOP. Nếu gửi qua API thì phải giữ minh chứng (ảnh, ghi âm).
- Zalo, Fanpage: đội tự kết nối tài khoản trên SOP (BTC không gán).
- Sale dán tin của khách để AI soạn câu trả lời: BTC tính là "Agent gen kịch bản hỗ trợ tư vấn".
- Giá LLM: $0,1624 vào / $1,8 ra cho 1 triệu token (sắp hạ còn $0,15 / $1). Mentor nói cứ tiêu token cho việc thật.

Đã làm trong Hub:
- Đơn giá LLM sửa theo BTC, chỉnh được ở Cài đặt. Trước đây Hub tính cao gấp ~13 lần.
- Đợt thử nghiệm mặc định 200 khách (hạn mức 65/35/65/35).
- Đọc từ điển BTC: `CUS_CAM_INTENT` là số thiết bị camera đã kết nối (trước đây Hub hiểu sai là mức quan tâm); dùng thêm `CURR_*`, `PAST_*`.
- Trang Dữ liệu có thêm: hồ sơ dịch vụ đang dùng (khách dùng nhiều dịch vụ), 2 luồng Bán thêm / Bán mới theo bộ lọc DW1,2, đời Wi-Fi của modem.
- Gợi ý điều hướng: modem Wi-Fi 4/5 thì mời nâng cấp thiết bị, chưa có Play thì mời nâng cấp Play, Loyalty trên 1.000 thì đổi điểm mua Camera hoặc thiết bị. Chưa nêu mức ưu đãi cụ thể.
- DW3 soạn **tin Zalo riêng cho từng khách**; sale bấm **Mở Zalo**, gửi từ Zalo cá nhân rồi bấm **Đã gửi Zalo**; Hub ghi người gửi để khách trả lời thì đúng người đó chăm sóc.
- Trang mới **Việc cần người xử lý**.
- 3 luật loại khách trong file bộ lọc DW1,2 **đã áp dụng mặc định**: loại tổ chức/hộ kinh doanh (`CUS_TYPE`), loại khách ngưng vì thanh toán (`CON_NET_STATUS`, `CON_FPLAY_STATUS`), loại khách "Rời phiên cao" khỏi bán thêm (`NET_SESSION_DROP_FREQ`). Chỉ huy có thể tắt ở Cài đặt.
- Khách không có trạng thái Internet: không tự xếp luồng. Gợi ý nâng cấp Pay chỉ khi FPT Play đúng 3 trạng thái trong bộ lọc; khách đang dùng Camera thì gợi ý nâng cấp Cam An Tâm.

Còn chờ chốt: chọn Lead SOP hay gửi số API; dòng tiêu đề file mẫu upload Lead SOP; nguyên nhân 632 lead trùng; cột chứa các điều kiện loại ở luồng Bán mới; danh sách ưu đãi chính thức.


## 10. Luồng nhận lead ngoài (Ads, SEO, affiliate, hotline)

Trang **Nguồn dữ liệu và đấu nối → Lead ngoài**:
- 3 cách đưa lead vào: **tải file** (.xlsx, .csv; đọc được cả file Facebook Lead Ads dạng UTF-16 phân cách tab), **dán từ Excel** (chọn loại "Lead ngoài"), **nhập từng lead** (khách gọi hotline, nhắn Zalo, SMS).
- Chỉ bắt buộc cột **SĐT**. DW1 tự nhận các cột Họ tên, Nhu cầu, Kênh, Chiến dịch, Người nhận, Thời gian, Ghi chú, kể cả tên cột tiếng Anh trong file xuất từ Facebook, Google, TikTok. File không có cột Kênh thì chọn kênh khi tải lên.
- DW1 chuẩn hóa số (+84, 84, dấu cách); **lọc trùng theo số** với mọi khách đã có, kể cả tệp BTC; bỏ số sai định dạng.
- DW2 phân loại nhu cầu (Internet bán mới, Play, Camera, nâng cấp mạng, gia hạn): luật từ khóa trước; không rõ thì LLM với nội dung đã che số, email. Không gửi họ tên, số điện thoại cho LLM.
- DW6 giao theo lô; lead tự để lại thông tin được ưu tiên gọi trước. Cột "Người nhận" trùng tên tài khoản thì giao thẳng cho người đó.
- Thêm nghiệp vụ **Internet FPT (bán mới)**, chỉ dùng cho lead ngoài.
- Bảng **Hiệu quả theo kênh**: lead vào, đã liên hệ, quan tâm, lead BTC xác nhận, đơn, doanh thu; Chỉ huy nhập chi phí quảng cáo để tính chi phí mỗi lead, doanh thu trên chi phí.
- Sửa lỗi: trước đây mọi đơn đều bị đếm là "đơn từ tệp BTC" (được thưởng 1,5 điểm). Giờ đơn của lead ngoài và Fanpage không còn đếm vào đó, đúng Guideline.
- Bảo mật: file lead có số điện thoại thật, chỉ lưu trên máy nội bộ hoặc SOP (Guideline IV.3).

## 11. Tích hợp bản mentor: email giao việc, kéo file lead từ Google Drive, hợp đồng

Giữ nguyên code mentor (commit `Mentor: …`, dựa trên PR #20), ghép vào bản sau PR #23:
- **Email giao việc (DW6):** `lib/mailer.js` gửi SMTP Gmail bằng App Password. Có hàng đợi, thử lại 3 lần, 20 email/phút. Cấu hình `SMTP_*`, `MAIL_MODE` trong `hub4/.env`; Gmail nhận của từng người sửa ở Quản trị → Đội; bật, tắt, gửi thử ở Cài đặt. Khách chỉ vào chặng "Đã tiếp cận" khi email đã gửi. Mặc định `MAIL_MODE=mock`: chỉ ghi log, không gửi thật.
- **File lead không có CUS_ID** (Date, Name, Phone, Address, Services, Note, UTM_*), tải lên hoặc kéo theo lịch từ link Google Drive: nhận diện SĐT + Date, kéo lại thì bỏ dòng đã nạp; Date mới là "đăng ký lại".
- **Hợp đồng:** 4 cột `HD đã ký`, `Ngày ký`, `Ngày active`, `Acc IBB` chuyển khách sang chặng "Có đơn" hoặc "Lắp đặt" trên Pipeline. Không tính KPI, Bảng điểm BTC.

Chỗ nối 2 bên:
- Hàm nhận lead ngoài của PR #23 đổi tên thành `extKeyMap`, `EXT_ALIAS`; dùng chung `normPhone` của mentor.
- Lead của mentor không tính là đơn từ tệp BTC.
- Bảng kênh lấy kênh từ `UTM_Source`.
- Lead ngoài giao thẳng cho người nhận cũng được gửi email.

**Nội dung email (Chỉ huy chốt 30/11):**
- **Lead nguồn ngoài** (file lead website, Ads không có CUS_ID; lead ngoài; khách Fanpage): email đầy đủ theo mẫu của mentor. Gửi qua Gmail; muốn dùng email công ty thì đổi `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS` trong `.env` sang máy chủ SMTP của FPT.
- **Khách tệp dữ liệu BTC:** email chỉ có mã khách, đợt, nghiệp vụ, điểm, lý do DW2 chọn, hạn liên hệ và link mở Bàn chốt đơn. **Không có SĐT, họ tên, địa chỉ** (Guideline IV.3). Địa chỉ Hub trong link đặt ở Cài đặt → Email giao việc; để trống thì Hub tự lấy IP mạng nội bộ của laptop.
- **Kéo file từ Drive và tải file Excel tay đều dùng được** (Excel là dự phòng). File trên Drive chỉ mở chia sẻ khi cần kéo, xóa sau 03/12.

**Hợp đồng, đơn hàng vào Pipeline:** sale nhập mã đơn ở Bàn chốt đơn thì DW6 tra API BTC. **DW8 tự tra lại 30 phút/lần** các đơn chưa xác minh, chưa hoàn tất, ghi nguyên văn trạng thái BTC trả về; không tự suy ra "đã lên tiền". **Khi DW6 không xác minh được đơn, hoặc API không có dữ liệu:** giữ nguyên luồng của mentor. 4 cột hợp đồng trong file lead (khớp theo SĐT, áp dụng cho mọi khách, kể cả khách tệp BTC) quyết định chặng "Có đơn" hoặc "Lắp đặt", và được ưu tiên trước kết quả tra API (hàm `stageOf`).

## 12. DW2 phân tích sâu từng khách (LLM)

- LLM đọc hồ sơ ẩn danh (không họ tên, SĐT, giới tính, tuổi) của khách đủ điều kiện, điểm cao trước. Trả về: sản phẩm nên chào, sản phẩm kèm, mức độ (cao / trung bình / thấp), lý do, câu mở lời (DW7 kiểm), lưu ý.
- Kết quả dùng để:
  - xếp thứ tự chọn đợt: cao +12, thấp −12, không đổi điểm luật;
  - hiện cho sale ở Bàn chốt đơn;
  - đưa vào hồ sơ khi DW3, DW5 soạn tin, kịch bản.
- Kiểm soát ở Cài đặt vận hành: **tự chạy (mặc định Tắt)**, số khách tối đa (3.500), trần USD riêng ($6). Tự chạy 20 khách mỗi phút, chỉ trong giờ thi, 7:00–21:00. Nút chạy tay "DW2 phân tích 50 khách tiếp theo" ở trang Dữ liệu (cần quyền nạp dữ liệu).
- Mục đích: việc AI thật giúp chọn khách tốt hơn, đồng thời đưa credit lên bậc một cách hợp lệ. Chi phí thật mỗi khách cần đo trên cổng BTC sau lượt chạy đầu (giả lập ~$0,0004/khách).
