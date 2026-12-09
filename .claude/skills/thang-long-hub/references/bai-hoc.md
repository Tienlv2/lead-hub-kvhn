# Bài học: lỗi đã gặp và quy ước code

Đọc trước khi sửa `lib/engine.js`, `lib/core.js`, `server.js`.

## Lỗi lớn đã sửa (không lặp lại)

| Lỗi | Nguyên nhân | Quy ước rút ra |
|---|---|---|
| `this._prof is not a function` (PR #28): mọi lượt DW5, DW3 hỏng, credit không tăng | `dataView()` lưu dữ liệu vào `this._prof`, đè hàm `P._prof` | Thuộc tính lưu tạm trên engine **không trùng tên hàm `P.*`**. Grep `P\.<tên> =` trước khi đặt tên |
| Ghép code mentor: `leadKeyMap`, `normPhone` trùng tên (PR #24) | Hàm định nghĩa sau âm thầm đè hàm trước | Ghép code người khác: grep mọi tên hàm mới; trùng thì đổi tên (`extKeyMap`, `EXT_ALIAS`) |
| `act()` vẽ lại trang trước khi đọc form (PR #14) | Đọc giá trị input sau khi DOM đã bị thay | Đọc hết giá trị form **trước** khi gọi hàm làm mới giao diện |
| Business API báo thành công giả (PR #13, #16) | API luôn HTTP 200 | Luôn đọc `status` trong body |
| `GET team/submissions` lỗi (PR #13) | `page_size` > 100 | Phân trang ≤ 100 |
| Giá LLM sai gấp ~13 lần (PR #22), rồi lệch ~2 lần (02/12) | Đơn giá cứng, cổng đổi giá | Ưu tiên chi phí thật cổng trả về; đơn giá chỉnh được ở Cài đặt; có migration đổi giá máy cũ |
| Mọi đơn bị đếm "đơn từ tệp BTC" (PR #23, #24) | Không phân luồng | Dùng `flowOf(x)`: `'btc'` hoặc `'ngoai'` |
| Lọc tục tĩu bắt nhầm "nguyên", "nguồn" (PR #20) | So khớp chuỗi con | So khớp nguyên từ |
| Hiểu sai cột `CUS_CAM_INTENT`, đời modem (PR #22) | Đoán nghĩa cột | Tra từ điển BTC, không đoán |
| Mỗi người mở `localhost` là một Hub riêng | Mỗi máy một state | Cả đội mở chung qua `http://<IP laptop>:8787`, `HOST=0.0.0.0` + `ACCESS_PIN` |
| Cập nhật bản mới mất dữ liệu (PR #37, #38) | Dữ liệu nằm trong `hub4/data` của bản giải nén | Dữ liệu cố định ở `~/ThangLongHub-data`; đổi `ROSTER_VER` phải giữ email, Gmail, mã NV, Zalo |
| Sao chép tin Zalo không chạy qua `http://IP` (PR #34) | `navigator.clipboard` cần HTTPS | Dự phòng `execCommand('copy')`, rồi hộp thoại sao chép tay |
| DW5 nêu sai tổng đài 1000 (PR #36) | LLM bịa | Mọi prompt kèm `FACTS`; `fixHotline` tự sửa; DW7 chặn khi duyệt |
| Tự đồng bộ credit hỏng, dò lại ~20 đường dẫn, chạm 60/phút | Dò lại mỗi lần lỗi | Đã có đường dẫn thì không dò lại; lỗi thì chờ 5 phút |
| Lead ngoài điểm cao chiếm hết lô (PR #35) | Không chia chỗ | `extSlots` = 2 lead ngoài/người |

## Quy ước code

- Code thuần JavaScript, **không thư viện ngoài**, Node ≥ 18. `core.js`, `kb.js`, `engine.js`, `mock.js` chạy được cả trình duyệt lẫn Node (khung UMD `module.exports = factory()`). Không dùng API chỉ có ở Node trong các file đó.
- Mọi lượt LLM đi qua `P.llm` (DW7 che PII, kiểm trần, chèn kho tri thức, ghi `llm_call`). Không gọi LLM trực tiếp.
- Mọi hành động có ý nghĩa: `this.evidence(dw, action, cus, data)` và `this.say(dw, text, opt)`; sau đó `this._save()`.
- Thay đổi cấu trúc `state` cần migration trong `P.init` (mẫu: `cfg.mig`, `cfg.migPrice2`), không bắt người dùng xóa dữ liệu.
- Server kiểm quyền ở từng route (`need(me, perm)`, `ownCustomer`), không tin giao diện.
- Văn bản giao diện tiếng Việt, câu ngắn, không thuật ngữ thừa; chỗ hẹp dùng tên tài khoản (TienLv2).
- Sửa `hub4/web/*`, `hub4/lib/*`, `assets_v4/*.js` xong **luôn chạy `node hub4/build.js`** và commit cả `index_4.html`.
