---
name: hub-phat-trien
description: Quy trình phát triển, sửa lỗi, thêm tính năng hoặc thêm Digital Worker cho Thăng Long Hub v4 (thư mục hub4/, index_4.html) an toàn: rà soát và đề xuất trước, nhánh mới, sửa đúng chỗ, ghép bằng build.js, kiểm thử tự động trên dữ liệu giả lập (giao diện 3 cỡ màn hình × 2 vai trò, server toàn luồng), mở PR và chỉ gộp khi Chỉ huy nói "gộp". Dùng mỗi khi được yêu cầu sửa, nâng cấp, nhân rộng hay đấu nối mới cho Hub.
---

# Phát triển Thăng Long Hub v4

Đọc skill `thang-long-hub` trước (bản đồ hệ thống, quy tắc bắt buộc) và `thang-long-hub/references/bai-hoc.md` trước khi sửa engine.

## Bước 0: Rà soát, đề xuất, chờ duyệt

Hệ thống đang ổn định. Chỉ huy (TienLv2) yêu cầu: **"không sửa hệ thống đang ổn định. Phần nào thấy bất cập thì rà soát và đề xuất tôi duyệt trước."**

- Yêu cầu rõ ràng (người dùng đã nói cụ thể cần sửa gì): làm luôn, theo các bước dưới.
- Tự phát hiện bất cập, hoặc thay đổi ảnh hưởng luật nghiệp vụ, phân quyền, dữ liệu khách, credit: **viết đề xuất ngắn** (vấn đề, bằng chứng, cách sửa, ảnh hưởng, rủi ro) và chờ duyệt. Không sửa trước.
- Luật nghiệp vụ chưa có nguồn: hỏi, không đoán.

## Bước 1: Nhánh mới từ main

```bash
git fetch origin main && git switch -c <ten-nhanh-tieng-viet-khong-dau> origin/main
```

## Bước 2: Sửa đúng chỗ

| Muốn đổi | Sửa file |
|---|---|
| Giao diện, trang, nút | `hub4/web/app.js`, `app.html`, `app.css` |
| Luật chấm điểm, chuẩn hóa dữ liệu, luật nội dung, công thức điểm | `hub4/lib/core.js` |
| Hành vi DW, luồng, tự động hóa, phân quyền | `hub4/lib/engine.js` |
| Kho tri thức nạp sẵn | `hub4/lib/kb.js` |
| Giả lập cho demo, kiểm thử | `hub4/lib/mock.js` |
| Đấu nối API thật, route, phiên đăng nhập | `hub4/server.js` |
| Hình DW, sơ đồ dùng chung app và slide | `assets_v4/dw-visual.js`, `assets_v4/slide-visual.js` |

**Không sửa tay `index_4.html`.** Sau khi sửa: `node hub4/build.js` (ghép lại `index_4.html`), commit cả nguồn lẫn `index_4.html`.

Thêm API mới: thêm route vào `ROUTES` trong `server.js` với `need(me, '<quyền>')` (và `ownCustomer` nếu thao tác trên khách), thêm hàm tương ứng vào `engine.js`, thêm nhánh giả lập trong `mock.js` để bản demo vẫn chạy.

### Thêm hoặc đổi một Digital Worker

1. Khai báo trong mảng `DW` ở đầu `lib/engine.js` (`id`, `name`, `layer`, `layerName`, `auto`, `job`, `ownerRole`). DW kiểm soát không được tắt thì thêm vào `LOCKED_DW`.
2. Viết hàm `P.<việc>` trong engine: gọi LLM qua `this.llm(...)`, ghi `this.evidence(...)`, báo `this.say(...)`, lưu `this._save()`; kiểm `this._dwOn('<DW>')`.
3. Muốn chạy tự động: nối vào `P.autoTick` (giữ giờ chạy 7:00–21:00 nếu có liên hệ khách, dừng khi chạm mức cảnh báo credit).
4. Thêm chặng vào Pipeline (`STAGES`) nếu DW tạo chặng mới; cập nhật trang Phòng DW, Kiến trúc nếu cần.
5. Ghi vào `hub4/BAN_GIAO.md` một mục mới (việc, lý do, nguồn luật, PR).

## Bước 3: Kiểm thử (bắt buộc trước khi mở PR)

Chạy từ gốc repo. Cả 2 script dùng dữ liệu giả lập, **không đụng `hub4/data`, `.env`, `ThangLongHub-data`**.

```bash
node hub4/build.js
node .claude/skills/hub-phat-trien/scripts/kiem_thu_giao_dien.js            # mọi trang × iPhone 13, 820px, 1440px × Chỉ huy, Sale: lỗi JS, tràn ngang
node .claude/skills/hub-phat-trien/scripts/kiem_thu_server.js               # bản sao hub4, LLM/API/email giả lập: đăng nhập, 403, tạo đợt, DW3, duyệt, DW6, DW5, minh chứng
```

- Thêm `--anh <thư mục>` vào lệnh giao diện để lưu ảnh từng trang, rồi xem ảnh những trang vừa sửa.
- Bản đầu (09/12/2026, sau PR #60): giao diện 90 lượt trang 0 lỗi; server 13/13 đạt. Kết quả kém hơn mức này là hồi quy.
- Sửa engine liên quan thời gian (autoTick, giao lô, chống spam): thử thêm bằng `lib/mock.js` với đồng hồ giả (giờ Việt Nam).
- Chỉ gọi API thật của BTC khi người dùng yêu cầu rõ, và không bao giờ trên dữ liệu khách thật.

## Bước 4: Commit, PR, chờ "gộp"

- Commit message tiếng Việt, nói rõ thay đổi và lý do.
- Đẩy nhánh, mở PR mô tả: vấn đề, cách sửa, kết quả kiểm thử (dán số liệu 2 script), việc đội cần làm trên laptop.
- **Không tự gộp.** Chỉ gộp khi Chỉ huy trả lời "gộp". Sau khi gộp, chờ GitHub Pages dựng xong rồi mở `index_4.html` trên Pages kiểm tra lại.
- Nhắc đội cập nhật laptop theo skill `hub-van-hanh` nếu thay đổi ảnh hưởng bản chạy thật.

## Nhận code từ người khác (file zip)

Tìm commit gốc mà người đó dựa vào, commit nguyên văn code của họ lên gốc đó trên một nhánh riêng, rồi **gộp** (merge) vào nhánh của mình. Không chép đè. Grep tên hàm trùng (bài học PR #24).
