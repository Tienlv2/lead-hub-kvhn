# Kiến trúc chi tiết Thăng Long Hub v4

Nguồn: mã trên nhánh `main` sau PR #60 (09/12/2026). Mã thay đổi thì kiểm lại bằng grep trước khi tin tài liệu này.

## Kiến trúc 6 tầng (trang "Kiến trúc và luồng dữ liệu")

1. **Đầu vào**: file BTC, Cus360 theo `hash_ids`, Google Sheet theo lịch, nhập tay hoặc dán Excel, lead ngoài, API ngoài.
2. **Lõi suy luận**: LLM nội bộ BTC (Qwen3.5), vòng ReAct (suy nghĩ, hành động gọi công cụ, quan sát).
3. **Bộ công cụ**: Cus360 data-ai, SOP Zalo, SOP Fanpage, gửi số BTC, tra đơn.
4. **Bộ nhớ**: `state.json`, kho tri thức, hồ sơ ẩn danh.
5. **An toàn và kiểm soát**: DW7 (PII, chèn lệnh, spam, trần credit, DỪNG).
6. **Quan sát**: DW8, `evidence.jsonl`, dòng truy vết từng sự kiện.

## 17 trang giao diện (`NAV` trong `hub4/web/app.js`)

| Nhóm | Mã trang (#hash) | Tên | Quyền xem (`VIEWPERM`) |
|---|---|---|---|
| Điều hành | tong-quan | Trung tâm điều hành | mọi người |
| | phong-dw | Phòng Digital Worker | mọi người |
| | can-nguoi | Việc cần người xử lý | mọi người |
| | kien-truc | Kiến trúc và luồng dữ liệu | mọi người |
| Quy trình bán | nguon-du-lieu | Nguồn dữ liệu và đấu nối | data, config, sell |
| | du-lieu | Dữ liệu và phân tích | wave, data |
| | chien-dich | Nội dung và chiến dịch | content, launch |
| | kho-tri-thuc | Kho tri thức | mọi người |
| | ban-chot | Bàn chốt đơn | sell |
| | pipeline | Pipeline toàn trình (8 chặng) | mọi người |
| Kiểm soát | credit | Credit và ngân sách | budget, audit |
| | bang-diem | Bảng điểm BTC | mọi người |
| | tuan-thu | Tuân thủ và minh chứng | mọi người |
| Lãnh đạo | hieu-qua | Hiệu quả và nhân rộng | mọi người |
| | to-chuc | Sơ đồ tổ chức | mọi người |
| | quan-tri | Quản trị hệ thống | users, dw, config, audit |
| | cai-dat | Cài đặt vận hành | config, budget |

Thanh tab dưới (điện thoại): `TABS = tong-quan, phong-dw, chien-dich, ban-chot, pipeline`. Trang mặc định theo vai trò: sale/tech → ban-chot, cs → chien-dich, còn lại → tong-quan.

## Vai trò và quyền (`ROLE_PERMS` trong `lib/engine.js`)

| Vai trò | Quyền | Tài khoản |
|---|---|---|
| lead (Chỉ huy) | toàn quyền | u1 TienLv2 |
| ops | wave, dw, data, audit, sell | u8 VanTh2 |
| cs | content, launch, sell, audit | u6 ThuyLt17 |
| sale | sell | u2 QuyenNt79, u4 CuongDh14, u5 HangNtt22, u7 ThangCv |
| tech | sell (+ extra config, audit) | u3 LocPt9 |

Quyền kiểm ở **cả** giao diện (`canView`, `can`) **và** server (`need(me, perm)`, `ownCustomer`). Sale chỉ thao tác khách của mình, trừ Chỉ huy và DVKH. DW7, DW8 nằm trong `LOCKED_DW`, không tắt được.

## API nội bộ của server (`ROUTES` trong `hub4/server.js`)

Công khai: `GET /api/health`, `POST /api/login`, `GET /api/me`, `POST /api/logout`. Còn lại cần phiên đăng nhập (cookie `tlh4_sid`, HttpOnly, 12 giờ) và PIN nếu đặt `ACCESS_PIN`.

| Nhóm | Đường dẫn | Quyền |
|---|---|---|
| Tài khoản | `/api/password`, `/api/admin/reset-password` | bản thân / users |
| Xem | `GET /api/view` (toàn bộ trạng thái; SĐT che theo người xem) | đăng nhập |
| Dữ liệu | `/api/data/upload`, `/api/data/synth`, `/api/data/source`, `/api/data/ingest`, `/api/data/cus360`, `/api/data/clear`, `/api/deep` | data (ingest đơn/lead: sell) |
| Đợt, nội dung | `/api/wave`, `/api/content`, `/api/approve`, `/api/kb` | wave / content |
| Tiếp cận | `/api/launch`, `/api/fbpost`, `/api/assign`, `/api/camp/sync`, `/api/camp/pause`, `/api/fb/inbox`, `/api/fb/reply`, `/api/fb/lead` | launch / content |
| Bán | `/api/script`, `/api/personal`, `/api/zalo-sent`, `/api/assist`, `/api/outcome`, `/api/order`, `/api/order/paid`, `/api/report`, `/api/lead/add` | sell + khách của mình |
| Điều hành | `/api/dw`, `/api/settings`, `/api/settings/spend`, `/api/sop/pages`, `/api/sop/scan`, `/api/sop/chan`, `/api/sync` | dw / config |
| Credit | `/api/credit/sync`, `/api/credit/auto` | budget |
| Email | `/api/mail/test`, `/api/mail/mode` | config |

## Hàm chính

**`lib/engine.js` (prototype `P`)**: `init`, `_save`, `say` (phòng chat DW), `evidence` (log minh chứng), `llm` (mọi lượt gọi LLM đi qua đây: DW7 che PII, trần credit, kho tri thức), `makeWave`, `genContent`, `approve`, `launch`, `fbPost`, `campSync`, `campPause`, `fbInbox`, `autoTick` (tự động hóa mỗi phút), `deepAnalyze` (DW2 phân tích sâu), `assign` (DW6 giao lô), `script` (DW5), `assist`, `outcome`, `_submit` (gửi số BTC), `order`, `recheckOrders`, `sync` (DW8), `ingest`, `ingestLeads`, `classifyLead`, `importOrders`, `_applyContract`, `syncCredit`, `creditAuto`, `_kbFor`, `kpi`, `leaderboard`, `view`, `login`, `setPassword`, `can`.

**`lib/core.js`**: `normalize` (chuẩn hóa dòng BTC), `score` (chấm điểm), `pickWave`, `compliance` (luật nội dung), `injection` (chèn lệnh), `fixHotline` + `HOTLINE`/`FACTS` (tổng đài 1900 6600), `btcScore` (công thức điểm BTC), `synth` (dữ liệu giả lập), `analyze`, `summary`, `promptProfile` (hồ sơ ẩn danh gửi LLM), `pbkdf2Hex`, `pwRule`, `keyMap`/`extKeyMap`/`leadKeyMap`/`orderKeyMap` (ánh xạ cột), `normPhone`, `scrubText`, `channelKey`, `needKey`.

## Dữ liệu và lưu trữ

- Server: `~/ThangLongHub-data` (Windows `%USERPROFILE%\ThangLongHub-data`, đổi bằng `DATA_DIR`): `state.json`, `evidence.jsonl`, `sessions.json`, bản sao `.env`. Lần đầu chạy tự chuyển từ `hub4/data` cũ.
- Tệp BTC >20k khách **chỉ nằm trong bộ nhớ**, không ghi `rows.json`; khởi động lại thì tải lên lại.
- Bản demo: `localStorage` khóa `tlh4_demo_v1`; đăng nhập demo bằng `sessionStorage.tlh4_uid`.
- Biến môi trường (xem `hub4/.env.example`): `BTC_API_KEY`, `BTC_BASE`, `LLM_MODE`, `BIZ_MODE`, `MAIL_MODE` (live/mock), `BTC_USAGE_URL`, `BTC_PORTAL_TOKEN`, `PORT`, `HOST`, `ACCESS_PIN`, `SMTP_*`, `MAIL_FROM*`, `EXT_API_KEY`, `DATA_DIR`.
