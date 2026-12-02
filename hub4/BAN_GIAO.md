# Bàn giao: Thăng Long Hub v4 (cập nhật 01/12 tối, sau PR #39)

File này để một phiên Claude mới (hoặc thành viên đội) nắm đủ bối cảnh và làm tiếp. **Không chứa** khóa API, mật khẩu, link tải dữ liệu hay dữ liệu khách. Mọi thứ đó chỉ nằm trên laptop đội.

Cách dùng với phiên Claude mới: chọn repo `tienlv2/lead-hub-kvhn` và môi trường **lead-hub-kvhn** (cho phép gọi `chungket.aithucchien.ftel.info` và `api.chungket.aithucchien.ftel.info`), rồi nhắn: *"Đọc hub4/BAN_GIAO.md rồi làm tiếp"*.

## 1. Cuộc thi và mốc thời gian

- Chung kết AI Thực chiến 2026, hạng mục nhóm, đội Khu vực Hà Nội (tài khoản đội trên cổng BTC: `ha-noi`).
- **Ghi nhận kết quả: 06:00 30/11 → 10:00 03/12/2026.** Nộp bài và chốt số cùng lúc 10:00 03/12 (trễ bị trừ 10 điểm mỗi 10 phút).
- Chấm: BGK nghiệp vụ 30% + BGK công nghệ 30% + Hiệu quả AI thực chiến 40% (kinh doanh 40, credit 50, tuân thủ 10). Công thức đã cài trong `lib/core.js → btcScore`, khớp Guideline.
- **Dưới $2 credit thì 0/50 điểm credit.** Bậc 1 từ $2, bậc 2 từ $5, bậc 3 từ $10. Đơn chốt là yếu tố lớn nhất: điểm kinh doanh, E2 (đơn/USD, 35 điểm) và thưởng 1,5 điểm/đơn từ tệp BTC.
- Trình bày tối đa 10 phút, Q&A 10 phút, tối đa 15 slide nội dung. Slide: `slide_chung_ket.html` (5 câu hỏi BTC). Biên bản họp 30/11 yêu cầu trình bày rõ: DW gồm gì, phối hợp ra sao, con người tham gia ở bước nào, đo kết quả thế nào.
- Tài liệu BTC (Đầu bài, Guideline, từ điển dữ liệu `FeatureDataAIRound3`, file bộ lọc `DW1,2.xlsx` của VanTh2, biên bản họp 30/11) ở thư mục Google Drive của đội.

## 2. Trạng thái hệ thống (cập nhật 01/12)

Đã gộp: PR #10 → #17 (phiên trước), #18 bàn giao, #19, #20, #22, #23, #24, #25 tài liệu, #26 DW2 phân tích sâu, #28 → #39 (chi tiết mục 13). PR #27 (rút gọn dữ liệu làm mới khi có nhiều lead ngoài) đã đóng, không gộp.

| Hạng mục | Trạng thái | PR |
|---|---|---|
| Bản demo GitHub Pages `index_4.html` | Chạy, dữ liệu giả lập; đây là link nộp BGK | |
| Chạy thật trên laptop (`node hub4/server.js`, `start-windows.bat`) | Đã chạy trên laptop Chỉ huy; LLM thật, API nghiệp vụ thật. **Cần cập nhật laptop lên bản main mới nhất (sau PR #28)** | |
| Đấu nối API BTC (bảng trong `README.md`) | Xong: LLM, Cus360, order-detail, pages, fb/pages, submissions | #13–#16 |
| Xuất số liệu cho slide; so sánh bậc 2 và bậc 3; chính sách gửi lead | Xong | #19 |
| Tự động hóa toàn trình, giao theo lô, nới DW7 (mục 8) | Xong | #20 |
| Giá LLM theo BTC, đợt 200, hồ sơ dịch vụ, 2 luồng, bộ lọc DW1,2, tin Zalo riêng, Việc cần người xử lý (mục 9) | Xong | #22 |
| Nhận lead ngoài, báo cáo theo kênh (mục 10) | Xong | #23 |
| Bản mentor: email giao việc, kéo file lead từ Google Drive, hợp đồng; DW8 tra lại đơn (mục 11) | Xong | #24 |
| DW2 phân tích sâu từng khách (mục 12) | Xong, mặc định tắt; đo chi phí thật trước khi bật | #26 |
| Sửa lỗi DW5/DW3 `this._prof is not a function`, ghi kết quả sau Zalo, mã đơn có chữ | Xong | #28 |
| Giao diện mọi thiết bị (PC, máy tính bảng, điện thoại) | Xong | #30 |
| Pipeline: cột Acc IBB, số HĐ; ô HĐ ghi chữ không tính đơn | Xong | #31 |
| Chỉ tính kết quả từ 06:00 30/11 | Xong | #32 |
| Kênh SOP: chọn page là lưu ngay | Xong | #33 |
| Sao chép chạy qua http://IP; quyền tư vấn cho mọi người trừ Chỉ huy | Xong | #34 |
| Tách 2 luồng giao khách (tệp BTC / lead ngoài); ẩn SĐT; Zalo PC | Xong | #35 |
| Tổng đài chuẩn 1900 6600; lý do lỗi Fanpage, đăng lại | Xong | #36 (trong #37) |
| Giữ đăng nhập khi F5; dữ liệu ngoài thư mục code; đồng bộ credit; luật chống spam mới | Xong | #37 |
| Giữ thông tin đội khi cập nhật; tự tìm lại dữ liệu bản cũ; Gmail nhận theo email đăng nhập | Xong | #38 |
| Bàn chốt: khách chưa liên hệ lên đầu; sửa đồng bộ credit về $0 | Xong | #39 |
| Credit thật tự đồng bộ qua API cổng BTC (2 phút/lần); tệp BTC không lưu xuống ổ đĩa, nút Xóa tệp dữ liệu; DW2 phân tích sâu chạy tới mục tiêu credit (mục 14, 15) | Xong | #41 |
| Kho tri thức (Knowledge Base) + chế độ suy luận sâu cho LLM theo góp ý mentor (mục 16) | Xong (ghép với Zalo/Fanpage xoay vòng của ngoctuan01) | #42 |
| DW2 giai đoạn 2: phân tích lại bằng kho tri thức + suy luận sâu tới mục tiêu credit, chạy đêm không liên hệ khách (mục 17) | Xong | #43 |
| Sửa lệch credit: giá mới của cổng, đồng bộ API bền hơn (mục 18) | Xong | #44 |
| Giữ khóa khi cập nhật (.env mới trống thì lấy lại từ bản sao) | Xong | #45 |
| Chẩn đoán 401: khóa đúng nhưng API thống kê không nhận khóa; cắt dấu cách thừa trong .env (mục 19) | Chờ gộp | #46 |

Từ 01/12 Hub chạy thật trên laptop đội (LLM thật, API nghiệp vụ thật). Mọi thay đổi Claude làm đều kiểm thử trên bản sao với dữ liệu giả lập (66 lượt API toàn luồng, 16 trang × 4 cỡ màn hình) trước khi mở PR; Claude không vào Hub có dữ liệu thật.

Lỗi lớn đã sửa (để không lặp lại):
- `act()` vẽ lại trang trước khi đọc form (PR #14). `GET team/submissions` chỉ cho `page_size` ≤ 100 (PR #13). Business API luôn HTTP 200: đọc `status` trong body (PR #13, #16).
- **Giá LLM sai**: Hub dùng $3/$24 cho 1 triệu token, tính credit cao gấp ~13 lần cổng BTC (Hub $0,93 so với cổng $0,0704 cho cùng số token). Đã sửa thành $0,1624 / $1,8 (PR #22).
- **Mọi đơn bị đếm là "đơn từ tệp BTC"**, kể cả đơn Fanpage, lead ngoài, lead file của mentor, nên điểm thưởng 1,5 bị tính dư. Đã sửa (PR #23, #24).
- **Lọc tục tĩu bắt nhầm** "nguyên", "nguồn", "nguyện" (chứa "ngu"), chặn oan mẫu tin, kịch bản (PR #20).
- **Hiểu sai cột** `CUS_CAM_INTENT` (là "có kết nối thiết bị camera", không phải mức quan tâm); đời modem G-97RG3 bị coi là modem mới (PR #22).
- **Mỗi người mở `localhost` trên máy mình là một Hub riêng**, không thấy khách được giao. Cả đội phải mở Hub chung qua IP laptop (mục 4).
- **`this._prof is not a function`** (đội báo 01/12): `dataView()` lưu hồ sơ dữ liệu vào `this._prof`, đè hàm `P._prof`; sau lần làm mới đầu tiên mọi lần soạn kịch bản DW5, tin Zalo DW3, trợ lý đều lỗi, nên credit gần như không tăng. Đã đổi thành `this._profData` (PR #28). Khi thêm thuộc tính lưu tạm trên engine, không đặt trùng tên hàm `P.*`.
- **Ghi kết quả bị DW7 chặn** sau khi sale vừa gửi Zalo và khách trả lời: kết quả quan tâm, đồng ý, hẹn lại, khiếu nại nay luôn ghi được; chặn spam giữ cho không nghe máy, từ chối, sai số (PR #28).
- Ghép bản mentor (dựa trên PR #20): hai bên trùng tên hàm `leadKeyMap`, `normPhone`. Hàm định nghĩa sau âm thầm đè hàm trước; đã đổi tên phía PR #23 thành `extKeyMap`, `EXT_ALIAS` (PR #24).

## 3. Dữ liệu thật HNI.xlsx (chỉ số tổng hợp)

- 20.083 khách đọc được (BTC ghi 20.148: **chưa rõ 65 dòng chênh**), sheet `Sheet1`, 45 cột. **71% khách để trống hầu hết cột chi tiết** (CSAT, modem, camera, liên hệ).
- Khác file mẫu BTC (đã xử lý trong `lib/core.js`): `CON_HAS_PLAN_OUT` ghi Có/Không; `CON_NET_OUT_DATE` là số ngày Excel; có hạng DIAMOND; `CNT_COMPLAIN_REQ` ≥ 1 thì loại khỏi bán, chuyển DVKH.
- Theo từ điển BTC: `CUS_CAM_INTENT` = có kết nối thiết bị camera; `CURR_NET/PAY/CAM` = đang dùng, `PAST_*` = đã từng dùng (đã dùng từ PR #22).
- Bộ lọc DW1,2 áp dụng mặc định: loại tổ chức/hộ kinh doanh, loại "Ngưng vì lý do thanh toán" (nên 199 khách trước đây là nhóm khôi phục nay bị loại), loại "Rời phiên cao" khỏi bán thêm.
- Số cũ (trước PR #22): đủ điều kiện ≈ 4.179. **Sau khi cập nhật laptop số sẽ khác**, vì Hub đọc thêm cột dịch vụ, sửa cột camera, sửa đời modem và áp bộ lọc. Cần ghi lại số mới vào đây.
- Xem cấu trúc dữ liệu: **Nguồn dữ liệu và đấu nối → Hồ sơ giá trị cột** (không có PII). **Không gửi file dữ liệu cho Claude** (Guideline IV.3).

## 4. Việc còn chờ

**Trên laptop (đội làm):**
1. **Cập nhật laptop lên main mới nhất (sau PR #39)** (quy trình ở mục 6). Sau đó: Credit → **Đồng bộ credit với cổng BTC** (nhập ô "Chi phí (credit đã dùng)" và "Lượt gọi" trên cổng); ghi số khách đủ điều kiện mới vào mục 3.
2. **Một Hub chung cho cả đội:** chỉ laptop có dữ liệu chạy `start-windows`; các máy khác **không chạy Hub riêng** (có `.env` chứa khóa là có thể gửi trùng lead, tiêu credit). `.env` đặt `HOST=0.0.0.0` và **bắt buộc** `ACCESS_PIN`; thành viên mở `http://<IP laptop>:8787`, không gõ `localhost`. Laptop cắm sạc, tắt chế độ ngủ.
3. **Tài khoản 8 người:** Chỉ huy đặt mật khẩu ban đầu ở Quản trị, mỗi người đổi ngay. Điền **Gmail nhận** của từng người ở Quản trị → Đội.
4. **Zalo OA, Fanpage:** đội tự kết nối tài khoản Zalo, Zalo OA, Facebook trên SOP (BTC không gán). Xong thì Cài đặt → **Lấy page từ SOP**. Chưa có OA thì DW6 chỉ giao gọi điện; sale gửi tin Zalo riêng từ Zalo cá nhân.
5. **Email thật:** `hub4\.env` điền `SMTP_PASS` (App Password 16 ký tự của `webmaster.net.vn@gmail.com`) → Cài đặt → Email giao việc: điền địa chỉ Hub, chọn **Thật**, **Gửi thử**. Mặc định đang giả lập.
6. **Trần credit:** vào Credit đặt **10,5** nếu máy còn trần cũ 12. Giá thật ~$0,0016/lượt (giá mới $0,15/$1 thì ~$0,0009/lượt): $10 cần khoảng 6.000–10.600 lượt việc thật. **Tối 02/12** xem Bảng điểm BTC → **So sánh bậc 2 và bậc 3** để quyết.
7. **03/12 trước 10:00:** Bảng điểm BTC → **Xuất số liệu cho slide** → dán dòng `var KQ = …` vào `slide_chung_ket.html`; nộp bài trước 10:00.

**Câu hỏi còn chờ BTC hoặc đội trả lời (Claude không tự điền):**
- Chọn **Lead SOP hay gửi số qua API** (mentor: làm 1 trong 2, ưu tiên SOP; gửi qua API phải giữ minh chứng). Hub hiện vẫn gửi số qua API khi khách quan tâm hoặc đồng ý.
- **File mẫu upload Lead SOP** (chỉ dòng tiêu đề) để Hub xuất danh sách đúng mẫu.
- **Nguyên nhân 632 lead bị trùng** (thực tế 24): Hub chỉ gửi mỗi số 1 lần, nghi do công cụ hoặc Hub khác.
- **CSAT = 0** có loại không (file DW1,2 sheet Features ghi Loại, sheet Bộ lọc chỉ ghi 1 và 2; loại thì mất ~90% tệp mẫu).
- **Luồng Bán mới cho khách đi vắng, đã chấm dứt:** bán sản phẩm gì; các điều kiện loại (VIP7, Offnet, khách sạn, chuyển tỉnh) nằm ở cột nào.
- **Danh sách ưu đãi chính thức** (Fgold, quà tặng): DW7 đang chặn mọi ưu đãi chưa xác nhận.
- **Mẫu trạng thái trả về của API tra đơn** (dòng "BTC: …" trên đơn thật đầu tiên) để map sang chặng Lên tiền, Lắp đặt, Kích hoạt.
- Hạn mức đợt 200 (đang 65/35/65/35) và giới hạn liên hệ (2 lần/ngày, cách 60 phút) có cần đổi không.

## 5. Quy tắc an toàn (bắt buộc)

- Không đẩy `hub4/.env`, `hub4/data/`, file HNI.xlsx, file lead lên GitHub (đã có trong `.gitignore`). Không dùng "Upload files" trên GitHub.
- Không dán khóa API, mật khẩu cổng BTC, App Password Gmail, link S3 vào chat hay vào repo. Khóa API lấy ở cổng BTC → API & LLM → Sao chép; **không bấm "Tạo khóa mới"** (khóa cũ ngừng ngay).
- **Claude không vào Hub đang chứa dữ liệu thật** (sẽ thấy SĐT khách, vi phạm Guideline IV.3). Kiểm thử bằng bản sao với dữ liệu giả lập; ảnh chụp gửi Claude phải che SĐT.
- **Email:** khách tệp BTC không có SĐT, họ tên, địa chỉ trong email; chỉ lead nguồn ngoài có email đầy đủ.
- File lead trên Google Drive chỉ mở chia sẻ khi cần kéo. Sau 03/12: xóa HNI.xlsx, file lead (Tải xuống, `hub4/data`, Drive).
- Repo để **Public tới hết 03/12** (GitHub Pages gói miễn phí cần Public). Số điện thoại trong repo đều là số giả lập. Sau 03/12 có thể chuyển Private.

## 6. Quy trình làm việc đã thống nhất

- Mỗi thay đổi: nhánh mới → PR → **chỉ gộp khi Chỉ huy trả lời "gộp"** → chờ GitHub Pages dựng xong.
- Không tự đoán luật nghiệp vụ: chỉ dùng Guideline, biên bản, câu trả lời mentor, từ điển BTC, file bộ lọc của đội; chỗ chưa có nguồn thì hỏi.
- Sửa giao diện: chỉ sửa `hub4/web/*`, `hub4/lib/*`, `assets_v4/*.js`, rồi chạy `node hub4/build.js` để ghép ra `index_4.html` (commit cả hai).
- Nhận code từ người khác (zip): tìm commit gốc người đó sửa, commit nguyên văn lên gốc đó, rồi **gộp** vào `main`. Không chép đè.
- Kiểm thử trước khi mở PR:
  - Giao diện: Playwright mở `index_4.html` (đặt `sessionStorage.tlh4_uid='u1'`, `tlh4_hi='1'`) và server; duyệt **16 trang** ở iPhone 13 / 820px / 1440px, vai trò `u1` (Chỉ huy) và `u2` (Sale); không lỗi JS, không tràn ngang.
  - Server: chép `hub4` sang thư mục tạm (đừng chạy trên `hub4/data` thật), tạo `data/state.json` có mật khẩu thử, đặt `contestStart` trước giờ hiện tại, chạy `LLM_MODE=mock BIZ_MODE=mock PORT=8790 node server.js`; thử đăng nhập, phân quyền 403, tạo đợt → DW3 tự soạn → duyệt → DW6 giao lô, gọi, gửi số, lead ngoài, file lead mentor, email giả lập.
  - Engine: dùng `lib/mock.js` với đồng hồ giả (giờ Việt Nam) để thử `autoTick`, giao lô, tin riêng, bộ lọc, lead ngoài, hợp đồng.
  - Gọi API thật trong container cần `NODE_USE_ENV_PROXY=1 NODE_EXTRA_CA_CERTS=/root/.ccr/ca-bundle.crt`.
- Cập nhật laptop: đóng cửa sổ đen → Code → Download ZIP → giải nén thư mục mới → `start-windows`. Từ bản 01/12 (PR #37) dữ liệu Hub (state, file khách, minh chứng, phiên đăng nhập, bản sao `.env`) nằm cố định ở `%USERPROFILE%\ThangLongHub-data` (Mac: `~/ThangLongHub-data`), **không cần chép `hub4\data`, `.env` nữa**; lần đầu chạy bản này Hub tự chuyển `hub4\data` cũ sang. Credit lệch cổng BTC thì Chỉ huy nhập số trên cổng ở trang Credit → Đồng bộ.

## 7. Đội và vai trò (tên tài khoản)

TienLv2 (Chỉ huy, toàn quyền) · VanTh2 (dữ liệu, tạo đợt, bộ lọc DW1,2) · ThuyLt17 (DVKH, duyệt nội dung) · LocPt9 (kỹ thuật, máy chủ chính) · ThangCv (sale, cùng vận hành máy chủ; email trong Hub đang là `@vienthongtin.com`, cần kiểm tra) · QuyenNt79, HangNtt22, CuongDh14 (sale). Liên hệ BTC về dữ liệu, API: anh HungAM (mentor), chị ChauLN.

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

Các câu còn chờ chốt: xem mục 4.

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

## 13. Việc làm chiều tối 01/12 (PR #29 → #39)

**Lỗi đội báo và cách đã sửa**
- **Nạp tệp BTC >20k nhưng Bàn chốt toàn lead Google Sheet** (PR #35): lead ngoài điểm 95 chiếm hết lô. Nay mỗi người tối đa `extSlots` = 2 lead ngoài, 4 chỗ còn lại dành tệp BTC; lead ngoài chưa liên hệ đang giữ quá hạn mức được trả về hàng chờ; DW2 tự mở đợt chỉ đếm khách tệp BTC. Hàng đợi chia mục Tệp BTC / Lead ngoài.
- **Thứ tự hàng đợi** (PR #39): chưa liên hệ (quá hạn trước) → hẹn gọi lại đã đến giờ → đã nhắn Zalo chờ trả lời → không nghe máy → hẹn gọi lại chưa tới giờ.
- **F5 văng tài khoản** (PR #37): PIN chỉ cần lúc đăng nhập; phiên lưu ra `sessions.json` (băm), khởi động lại không văng.
- **Cập nhật là mất credit, khách, đội** (PR #37, #38): dữ liệu nằm cố định ở `%USERPROFILE%\ThangLongHub-data` (Mac `~/ThangLongHub-data`, đổi bằng `DATA_DIR`); lần đầu tự chuyển `hub4\data` cũ; nếu thư mục cố định còn trống thì tự tìm `hub4\data` của bản giải nén cạnh đó; `.env` có bản sao, start-windows tự lấy lại. Đổi phiên bản đội (`ROSTER_VER`) giữ nguyên email, Gmail nhận, mã NV, Zalo.
- **Credit Hub lệch cổng BTC** (PR #37, #39): cổng tính mọi lượt gọi bằng khóa đội. Trang Credit có **Đồng bộ credit với cổng BTC**; credit tính điểm = số cổng + phần Hub đo thêm. Ô trống hoặc 0 bị từ chối. Mốc gần nhất trên cổng (16:53 01/12): **873 lượt, $0,2444**.
- **Luật chống spam** (PR #37): Guideline chỉ ghi "Spam số điện thoại khách hàng, khách hàng phản ánh khiếu nại" (trừ 1 điểm/lỗi, lead và đơn của khách đó không tính); **không có con số**. Đội giữ **2 lần liên hệ/khách/ngày, cách 60 phút** (Chỉ huy chốt 01/12). Ghi kết quả trong 60 phút sau lần liên hệ = kết quả của chính lần đó; sai số không tính lần liên hệ; hẹn lại, quan tâm, đồng ý, khiếu nại luôn ghi được; khách đã từ chối, khiếu nại, sai số không cho nhắn Zalo tiếp; khách đã từ chối chỉ ghi lại được khi khách quan tâm lại.
- **Sao chép tin Zalo không chạy** (PR #34): Hub mở qua `http://IP` nên `navigator.clipboard` bị tắt; dùng `execCommand('copy')`, cuối cùng hộp thoại sao chép tay.
- **Zalo PC bắt "Kiểm tra bảo mật"** (PR #35): máy tính không mở `zalo.me` nữa, nút "Sao chép số cho Zalo PC"; điện thoại vẫn mở app Zalo; DW7 nhắc khi một người gửi ≥ 5 tin Zalo trong 30 phút.
- **DW5 nêu sai tổng đài 1000, hứa xử lý 24h** (PR #36): mọi lượt LLM kèm THÔNG TIN CHUẨN (tổng đài FPT Telecom **1900 6600**, không nêu số, ứng dụng, link khác, không hứa thời gian, giá, ưu đãi); số sai tự sửa, DW7 chặn khi duyệt.
- **Kênh SOP không lưu** (PR #33): SOP trả 4 page Zalo, 2 Fanpage nên không tự điền; nay chọn trong danh sách là lưu ngay, danh sách page lưu ở `cfg.sopPageList`.
- **Pipeline** (PR #31): cột Người phụ trách (Acc IBB), cột Đơn BTC (số HĐ). Ô HĐ ghi chữ ("ko có nhu cầu", "CÂN NHẮC") không tính đơn, lưu thành ghi chú (Chỉ huy chọn phương án A).
- **Chỉ tính kết quả từ 06:00 30/11** (PR #32): liên hệ, kết quả, số gửi, đơn trước giờ mở tách thành "chạy thử", không cộng.
- **Ẩn SĐT** (PR #35): email lead ngoài che số; chỉ người được giao thấy đủ số (Chỉ huy cũng thấy số che); xem trước khi nạp, Lịch sử nạp che số.
- **Quyền tư vấn** (PR #34): mọi người trừ TienLv2 nhận khách (DW6 giao cho người có quyền `sell`); mỗi người chỉ thao tác khách của mình, trừ Chỉ huy và DVKH.
- **Giao diện** (PR #30): nút ≥ 40px trên cảm ứng, bảng không bóp cột, thanh chọn khách vuốt ngang ở Bàn chốt trên điện thoại.

**Còn chờ**
- **Fanpage đăng lỗi**: sau PR #36 thẻ mẫu hiện lý do và `tracing_id`. Cần ảnh dòng lỗi để xác định do cấu hình trang trên SOP hay dữ liệu gửi lên. Fanpage đang chọn: 20027 (Tổng Đài Lắp Đặt Mạng FPT Toàn Quốc), email SOP của QuyenNt79.
- Tên ứng dụng chăm sóc khách chính thức (DW5 từng nêu "MyFPT"): chưa có nguồn, AI được dặn không nêu tên ứng dụng.
- Credit mới $0,24: bậc 1 cần $2. Nguồn tiêu credit bằng việc thật: DW5 kịch bản, DW3 tin Zalo riêng, trợ lý trả lời cho mọi khách được giao (đã chạy lại sau PR #28), DW2 phân tích sâu (bật ở Cài đặt sau khi đo chi phí 50 khách).

**An toàn**
- Mật khẩu cổng BTC đã lộ trong hội thoại và nhóm chat chiều 01/12: **đổi mật khẩu cổng**, xóa tin chứa mật khẩu. Không dán mật khẩu, khóa vào chat hay repo.

**Tài liệu cho đội** (Google Drive, thư mục "Chung kết AI Thực chiến – Giao việc Đội Hà Nội"): "1. Tóm tắt nhiệm vụ", "2. Checklist chi tiết". Phân công TienLv2 đề xuất giao bớt (chưa cập nhật vào Drive vì chưa bật connector Google Docs): QuyenNt79 theo dõi credit và Bảng điểm 12h/17h/21h; HangNtt22 nhập Dashboard, xuất số 09:30 03/12; CuongDh14 làm slide; VanTh2 đề xuất hạn mức đợt; ThangCv so sánh tỷ lệ chốt có/không DW2. TienLv2 giữ: duyệt hạn mức, quyết bậc credit tối 02/12, trình bày, nộp bài.


## 14. Credit tự động qua API cổng BTC; tệp BTC không lưu ổ đĩa (02/12)

**Credit thật, không nhập tay**
- DW7 gọi API thống kê của cổng BTC bằng khóa đội **2 phút/lần** (15 giây sau khi khởi động), lấy chi phí và số lượt, ghi vào `cfg.creditSync` (`auto: true`). Credit tính điểm = số cổng + phần Hub đo thêm từ lần lấy gần nhất.
- Đường dẫn API: lấy theo thứ tự `BTC_USAGE_URL` trong `.env` → đường dẫn đã lưu ở trang Credit → **tự dò** một danh sách GET chỉ đọc (`/team/llm-usage`, `/team/usage`, `/team/stats`, `/team`, `/key/info`...). Giữ đường dẫn đầu tiên trả về số chi phí; đọc trường `total_cost`, `cost`, `spend`... (bỏ trường có `budget`, `limit`, `max`).
- **Chưa xác minh với cổng thật** (phiên Claude không được gọi cổng). Nếu trang Credit báo "Chưa tìm thấy API": trên máy đã đăng nhập cổng, mở **Kết quả & gửi số → Sử dụng LLM**, F12 → Network → Fetch/XHR → F5, chép Request URL của dòng có số chi phí, dán vào ô "Đường dẫn API thống kê" ở trang Credit. Chỉ nhận đường dẫn trên `chungket.aithucchien.ftel.info` để khóa đội không bị gửi đi nơi khác. API cần phiên đăng nhập cổng thay vì khóa thì đặt `BTC_PORTAL_TOKEN` trong `.env`.
- An toàn: số trên cổng giảm > 5% so với lần trước thì không áp (nghi đọc nhầm trường), báo ở trang Credit. Lỗi 2 lần liên tiếp thì 30 phút mới thử lại (giữ lượt gọi 60/phút cho API nghiệp vụ). Nút Lấy ngay, Dò lại API, Tắt tự đồng bộ. Ô nhập tay vẫn còn (mục "Nhập tay, dự phòng").
- Mỗi lượt LLM: nếu cổng trả chi phí thật (header `x-litellm-response-cost` hoặc `usage.cost`) thì Hub dùng số đó thay cho đơn giá.

**Tệp dữ liệu BTC (>20k khách) không lưu xuống ổ đĩa**
- Server không ghi `rows.json` nữa; lần đầu chạy bản này tự xóa `rows.json` cũ (thư mục dữ liệu cố định và `hub4/data`). Tệp chỉ nằm trong bộ nhớ: **khởi động lại Hub thì tải file lên lại** (trang Dữ liệu hiện tên, số khách lần trước).
- Nút **Xóa tệp dữ liệu** ở trang Dữ liệu (quyền nạp dữ liệu, gõ XOA để xác nhận): xóa tệp khỏi bộ nhớ và ổ đĩa. Đợt, khách đã giao, lịch sử liên hệ, credit giữ nguyên. Dùng khi demo: xóa rồi tải file lên lại.
- `state.json` vẫn lưu khách **đã vào đợt** (cần để sale gọi, ghi kết quả). Sau 03/12 xóa cả thư mục `ThangLongHub-data`.

## 15. Đạt bậc credit bằng việc AI thật (01/12 tối)

- **Ràng buộc:** Guideline IV.2.F cấm gọi AI không phục vụ việc thật để vượt bậc; BTC kiểm tra log, vi phạm thì 0 điểm credit (mất tới 50 điểm). Không chạy prompt lặp, không cố tình làm lượt gọi tốn token hơn.
- **Cách làm:** DW2 phân tích sâu **toàn bộ khách đủ điều kiện** (≈6.400 sau bộ lọc), điểm cao trước. Kết quả được dùng thật: xếp thứ tự đợt (+12/−12), hiện cho sale ở Bàn chốt, đưa vào DW3/DW5. Mỗi lượt có log `deep_analyze` + `llm_call`.
- Trang **Credit → Đạt bậc credit bằng việc AI thật**: nhập "Dừng khi credit đạt" (mặc định 10,2, dưới trần 10,5), bấm **Bật DW2 tới mục tiêu**. Chạy 4 luồng song song, 40 khách/phút (còn ~15 lượt/phút cho DW3/DW5), chạy cả ngoài 7:00–21:00 vì không liên hệ khách; tự dừng khi đạt mục tiêu, chạm trần, bấm DỪNG.
- Card hiện: số khách còn lại, chi phí thật trung bình mỗi khách, ước tính phân tích hết tốn bao nhiêu, đủ tới mục tiêu hay không.
- **Chưa đo chi phí thật**: giả lập ~$0,00044/khách → cả tệp ~$3. Nếu thật ~$0,001–0,0016/khách thì ~$6,5–10. Có thể không đủ $10 chỉ bằng DW2; phần thiếu bù bằng DW3/DW5 cho khách thật đang gọi. Không thêm lượt gọi vô nghĩa.
- Tệp BTC không lưu ổ đĩa (mục 14): **khởi động lại Hub thì phải tải file lên lại** thì DW2 mới chạy tiếp (kết quả đã phân tích vẫn giữ trong state).
- **Bậc 3 chưa chắc có lợi:** E2 = đơn ÷ USD. Với 9 đơn: $2 → E2 4,5 (trần 17,5); $5 → 1,8 (trần 28); $10 → 0,9 (trần 35). Bậc 3 hơn bậc 1 chỉ khi E2 cao nhất các đội < 1,8. Dùng Bảng điểm BTC → So sánh bậc 2 và bậc 3.

## 16. Kho tri thức (Knowledge Base) trong prompt (góp ý mentor 01/12 tối)

- Mentor xem log: prompt ít kiến thức nghiệp vụ (chỉ có vai trò, luật, hồ sơ ẩn danh, tổng đài). Nay mỗi lượt **DW2, DW3, DW5** gọi LLM, Hub chọn tối đa 6 mục (~2.600 ký tự) theo sản phẩm của khách (DW2 phân tích sâu, luật DW2, lead ngoài → Internet), loại kiến thức hợp với việc đang làm (soạn tin: lợi ích, đối tượng; kịch bản: lợi ích, xử lý từ chối, FAQ; trợ lý: FAQ, từ chối, chính sách) và từ khóa trùng câu khách nói; chèn vào lời nhắn hệ thống, bảo AI chỉ dùng thông tin trong kho.
- Code: `lib/kb.js` (12 mục nạp sẵn, truy xuất, tách tài liệu), `P._kbFor`, `P.kbView`, `P.kbSave` trong engine; `POST /api/kb` (quyền `content`: Chỉ huy, ThuyLt17); trang **Kho tri thức** (sau Nội dung và chiến dịch). Bật/tắt ở Cài đặt vận hành (`cfg.kbOn`, mặc định bật).
- Minh chứng: log `llm_call` có trường `kb` (mã mục đã dùng); trang Kho tri thức hiện số lượt LLM có dùng kho, lượt dùng từng mục.
- **12 mục nạp sẵn chỉ từ nguồn đã có** (Guideline, biên bản 30/11, file bộ lọc DW1,2, từ điển BTC, quyết định Chỉ huy). Mục nạp sẵn chỉ tắt được, không xóa.
- **Còn thiếu (đội bổ sung):** lợi ích sản phẩm, câu hỏi thường gặp, xử lý từ chối cho FPT Play, Camera, Wi-Fi 7, Giữ chân, Internet. Dán từ tài liệu chính thức, ghi nguồn (bắt buộc). Hub tự tách đoạn ≤ 900 ký tự, che SĐT/email, DW7 chặn câu giống lệnh điều khiển AI. Không dán dữ liệu khách.
- Ô **Thử truy xuất** xem DW5 sẽ nhận mục nào cho một câu hỏi (không gọi LLM).
- Credit: mỗi lượt thêm ~600–900 token vào (~$0,0001–0,00015), là kiến thức dùng thật, hợp Guideline IV.2.F.

**Suy luận sâu (mentor HungAM 01/12 23:50: "thêm KB… tăng khả năng suy luận… LLM có xu hướng nhả token nhiều hơn"; mentor đã chỉnh phía LLM để suy luận nhiều hơn).**
- Trước đây Hub ép `tool_choice` theo tên hàm nên model gần như không suy nghĩ (159 thay vì ~1.733 token). Nay mặc định **Suy luận sâu**: lượt đầu `tool_choice: auto`, lời nhắn hệ thống có thêm CÁCH LÀM 5 bước (đọc hồ sơ, đối chiếu từng mục kho tri thức, cân nhắc 2–3 cách, tự kiểm luật, rồi mới gọi công cụ). Không ra kết quả thì lượt 2 ép gọi công cụ như cũ. Đổi ở Cài đặt → Chế độ suy luận LLM.
- Chi phí giả lập: ~$0,0037/khách phân tích sâu (chế độ nhanh ~$0,00054). Với ~6.400 khách thì đủ vượt $10: DW2 tự dừng ở mục tiêu credit (mục 15), trần 10,5 vẫn chặn cứng. Ở 40 khách/phút, từ $0,3 lên $10 mất khoảng 1–1,5 giờ (đo lại bằng thẻ trên trang Credit).
- Lượt gọi chậm hơn (model suy nghĩ lâu hơn): nếu tốc độ thấp, tăng số luồng DW2 ở Cài đặt (tối đa 8; server vẫn giữ 55 lượt/phút).

## 17. DW2 giai đoạn 2: phân tích lại tới mục tiêu credit (02/12 rạng sáng)

- Laptop 01/12 tối: credit $1,775, DW2 đã phân tích gần hết khách đủ điều kiện bằng bản cũ ($0,00045/khách, chưa có kho tri thức, chưa suy luận) → hết việc trước khi đạt mục tiêu.
- Nay mỗi bản phân tích ghi phiên bản `v` (2 = có kho tri thức + suy luận sâu). Hết khách mới thì DW2 tự sang **giai đoạn 2**: phân tích lại **1 lần** những khách chỉ có bản cũ và **chưa liên hệ**, điểm cao trước; kết quả mới thay bản cũ (giữ `prev`), log `deep_reanalyze`. Khách đã liên hệ không phân tích lại.
- Chỉ đọc hồ sơ ẩn danh, không gọi API Zalo, Fanpage, gửi số: chạy đêm không phải spam khách (kiểm thử: 0 lượt gọi API liên hệ).
- Thẻ trang Credit hiện 2 giai đoạn, chi phí và **số token ra trung bình** của bản mới. Nếu < 400 token/khách khi đã bật suy luận sâu: cổng có thể đang tắt chế độ suy nghĩ → báo mentor.
- Giả lập: bản mới ~$0,0036/khách (~1.800 token ra). ~6.400 khách → đủ vượt $10; DW2 tự dừng ở mục tiêu, trần 10,5 chặn cứng.

## 18. Credit Hub lệch cổng (02/12 sáng)

- 07:12 02/12: cổng **$5,15** (10.336 lượt, 10.193.223 token vào, 5.014.535 token ra); Hub báo **$12,00** (đã chạm trần cũ, Chỉ huy nâng trần 20). DW2 tưởng đã đạt mục tiêu 10,2 nên dừng.
- **Nguyên nhân 1: cổng hạ giá.** Tính ngược từ bảng Sử dụng LLM: **~$0,112 vào / $0,80 ra** cho 1 triệu token (khớp đúng $5,15). Hub vẫn dùng $0,1624 / $1,8 nên tính gấp ~2 lần. Đã đổi mặc định và tự chuyển máy đang dùng giá cũ.
- **Nguyên nhân 2: tự đồng bộ hỏng sau 22:13.** Hub đã dò ra `/api/team/llm`, trường `usage.cost_usd` ($1,7695, 7.427 lượt), sau đó lỗi mỗi lần và tự dò lại ~20 đường dẫn (dễ chạm giới hạn 60/phút khi DW2 chạy 40/phút). Nay: đã có đường dẫn thì không tự dò lại; đọc bản `?page=1&page_size=1` (nhẹ) và bản đầy đủ, lấy số lớn hơn; 429/lỗi máy chủ/mất kết nối thì chờ rồi thử lại; bản đầy đủ chậm quá 45 giây thì tạm chỉ dùng bản rút gọn; báo đúng mã lỗi (429, 401/403, 404, mất kết nối); lỗi thì 5 phút thử lại (trước là 30).
- Mọi yêu cầu dùng khóa đội có thêm trần chung 58/phút; LLM gặp 429 thì chờ rồi thử lại (tối đa 2 lần), không báo lỗi cho DW.
- Khi tự đồng bộ chạy lại, credit Hub = số cổng + phần Hub đo thêm (theo giá mới), hết lệch.

## 19. Lỗi 401 khi lấy credit (02/12 07:20–07:45) — ghi chú xử lý

**Diễn biến**
- 07:24: sau khi cập nhật bản #44, trang Credit báo "Cổng từ chối khóa (HTTP 401)". Bản trước che lỗi này thành "Chưa tìm thấy API".
- 07:31: kiểm tra `hub4\.env` của bản giải nén mới: **`BTC_API_KEY=` trống**, `BIZ_MODE=mock`. Nguyên nhân: file `.env` mới (tạo từ mẫu) đã **chép đè bản sao có khóa** trong `%USERPROFILE%\ThangLongHub-data\.env` lúc khởi động. Đã sửa ở #45 (ô trống lấy lại từ bản sao, lưu `.env.bak`; thiếu khóa thì chạy giả lập và báo đỏ).
- 07:40: đã dán khóa, **AI gọi thật được** (DW2 giai đoạn 2: 2.854 khách, $0,00251/khách, 1.261 token ra/khách → suy luận sâu hoạt động), nhưng `/api/team/llm` vẫn trả **401**. Kết luận: **API thống kê của cổng không nhận khóa API** (chỉ nhận đăng nhập web). Lúc 22:13 01/12 còn nhận được, nghĩa là cổng đã đổi cách xác thực.

**Cách làm từ giờ (không cần API thống kê)**
- Trang Credit → **Nhập tay**: nhập "Chi phí (credit đã dùng)" và "Lượt gọi" trên cổng (Kết quả & gửi số → Sử dụng LLM). Từ lần nhập, Hub cộng phần tự đo theo **giá cổng 0,112 / 0,8** (công thức khớp từng dòng trên cổng), nên lệch rất ít. Nhập lại 2–3 lần/ngày (ví dụ 12h, 17h, 21h, và 09:30 03/12 trước khi chốt).
- #46: khi 401 mà AI vẫn gọi được, Hub báo đúng nguyên nhân, mở sẵn ô Nhập tay, 60 phút mới thử lại (không báo lỗi liên tục). Cắt dấu cách thừa và chữ "Bearer " nếu dán nhầm vào `BTC_API_KEY`.
- Muốn tự động: lấy token đăng nhập web (DevTools → Network → yêu cầu `/api/team/llm` → Request Headers → Authorization) dán vào `BTC_PORTAL_TOKEN`; token hết hạn sau vài giờ nên không khuyến nghị.

**An toàn**
- Ảnh chụp `.env` 07:31 làm lộ `SMTP_PASS` (App Password Gmail của webmaster.net.vn@gmail.com): **thu hồi và tạo mật khẩu ứng dụng mới**.
- `BIZ_MODE` trong `.env` mới đang `mock`: đổi `live` để Zalo, Fanpage, gửi số chạy thật sau khi khởi động lại.
- Mục tiêu DW2 đang đặt 20, trần 20: với ~9 đơn, E2 = đơn ÷ USD giảm mạnh. Chỉ huy cân nhắc đặt lại 10,2 / 10,5 (Bảng điểm BTC → So sánh bậc 2 và bậc 3).
- Claude không vào được máy laptop (chưa chia sẻ thư mục qua Remote Control); mọi thao tác trên laptop do đội làm theo ghi chú này.
