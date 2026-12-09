# Đấu nối API cổng BTC (chung kết AI Thực chiến 2026)

Gốc: `https://api.chungket.aithucchien.ftel.info/api`, header `Authorization: Bearer <khóa đội>`. Giới hạn 60 yêu cầu/phút: code giữ 55/phút cho API nghiệp vụ, trần chung 58/phút cho mọi yêu cầu dùng khóa đội.

**Cạm bẫy lớn nhất:** Business API **luôn trả HTTP 200**. Phải đọc `status` trong body (200/201/202 là thành công); lỗi kèm `tracing_id`. Thừa hoặc sai tên trường thì 400.

| Việc | API | DW | Ghi chú |
|---|---|---|---|
| LLM | `chat/completions`, model `hosted_vllm/Qwen/Qwen3.5-35B-A3B-FP8` | DW2, DW3, DW5 | **không gửi `max_tokens`**; chế độ Nhanh ép `tool_choice`, Suy luận sâu dùng `auto` rồi ép ở lượt 2; 429 thì chờ, thử lại tối đa 2 lần |
| Lấy số liên hệ | `business/ai_thuc_chien/cus360/data-ai` `{hash_ids}` | DW1 | lô 50 mã |
| Page Zalo, Fanpage | `ai_thuc_chien/pages`, `fb/pages` `{email}` | DW4 | email FTEL đã kết nối SOP |
| Gửi Zalo | `ai_thuc_chien/campaigns/create` | DW4 | 202 bất đồng bộ; hết giờ chờ thì kiểm `campaigns/list`, **không gửi lại** |
| Theo dõi, tạm dừng Zalo | `campaigns/detail`, `campaigns/change-status` | DW4, DW7 | |
| Đăng Fanpage | `ai_thuc_chien/fb/posts/create` (`status: visiable`, đúng chính tả của BTC) | DW4 | chặn đăng trùng |
| Chatbot Fanpage | `fb/posts/list`, `fb/posts/detail` | DW5 | BTC không có API trả lời bình luận: DVKH dán câu trả lời lên SOP Chat |
| Gửi số lead | `POST team/submissions {phone}` | DW6 | trạng thái: checking, lead, not_lead, duplicate, error |
| Đồng bộ kết quả | `GET team/submissions?page=&page_size=100` | DW8 | **`page_size` tối đa 100** |
| Tra đơn | `ai_thuc_chien/saleplatform/order-detail` (`reg_id` hoặc `order_id`) | DW6, DW8 | thành công khi `set_attributes.Code == 200`; ghi nguyên văn trạng thái, không tự suy "đã lên tiền" |
| Credit thật | `/api/team/llm`, trường `usage.cost_usd` (đã dò ra 01/12) | DW7 | 2 phút/lần; đọc bản `?page=1&page_size=1` và bản đầy đủ, lấy số lớn hơn; số giảm >5% thì không áp |

BTC **không có API gọi điện**: sale gọi bằng điện thoại, DW5 soạn kịch bản, kết quả ghi vào Hub. Không có API tạo Lead SOP.

Đơn giá LLM đã đổi 2 lần: $3/$24 (sai, gấp ~13 lần) → $0,1624/$1,8 (30/11) → **~$0,112/$0,80 cho 1 triệu token** (02/12, tính ngược từ cổng). Nếu cổng trả chi phí thật (`x-litellm-response-cost` hoặc `usage.cost`) thì Hub dùng số đó.

Gọi API thật từ container Claude cần `NODE_USE_ENV_PROXY=1 NODE_EXTRA_CA_CERTS=/root/.ccr/ca-bundle.crt` và môi trường cho phép host `chungket.aithucchien.ftel.info`, `api.chungket.aithucchien.ftel.info`. Cổng chung kết đã đóng sau 03/12; khi nhân rộng phải thay bằng API nội bộ FPT (Cus360, tổng đài, IBB), xem `nghiep-vu.md` mục Nhân rộng.
