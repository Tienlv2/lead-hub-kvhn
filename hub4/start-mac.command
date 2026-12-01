#!/bin/bash
# Thăng Long Hub v4 · khởi động trên MacBook (bấm đúp file này)
cd "$(dirname "$0")" || exit 1
echo "=============================================="
echo " Thăng Long Hub v4 · Phòng điều hành Digital Worker"
echo "=============================================="

if ! command -v node >/dev/null 2>&1; then
  echo "Máy chưa có Node.js. Đang mở trang tải về, cài bản LTS rồi bấm đúp lại file này."
  open "https://nodejs.org/en/download"
  read -r -p "Nhấn Enter để đóng..." _
  exit 1
fi
NODE_MAJOR=$(node -p "process.versions.node.split('.')[0]")
if [ "$NODE_MAJOR" -lt 18 ]; then
  echo "Node.js đang là bản $(node -v). Cần bản 18 trở lên, cài bản LTS mới tại nodejs.org."
  open "https://nodejs.org/en/download"
  read -r -p "Nhấn Enter để đóng..." _
  exit 1
fi

# Bản mới tải về chưa có .env: lấy lại bản sao trong thư mục dữ liệu cố định
if [ ! -f .env ] && [ -f "$HOME/ThangLongHub-data/.env" ]; then cp "$HOME/ThangLongHub-data/.env" .env; chmod 600 .env; echo "Đã lấy lại cấu hình .env từ $HOME/ThangLongHub-data"; fi
echo "Dữ liệu Hub lưu ở $HOME/ThangLongHub-data (cập nhật bản mới không mất dữ liệu)."
if [ ! -f .env ]; then
  echo ""
  echo "Lần chạy đầu: cần khóa API của đội."
  echo "Lấy ở https://chungket.aithucchien.ftel.info/team/api, mục Khóa API của đội, bấm Sao chép."
  read -r -p "Dán khóa API rồi nhấn Enter (để trống nếu chỉ muốn chạy giả lập): " KEY
  KEY=$(printf '%s' "$KEY" | tr -d '[:space:]')
  awk -v k="$KEY" '{ if ($0 ~ /^BTC_API_KEY=/) print "BTC_API_KEY=" k; else print }' .env.example > .env
  chmod 600 .env
  echo "Đã lưu khóa vào hub4/.env (chỉ nằm trên máy này)."
fi

echo ""
echo "Đang chạy. Giữ cửa sổ này mở trong suốt buổi thi; đóng cửa sổ là dừng hệ thống."
echo "Máy sẽ không ngủ trong lúc chạy."
(sleep 2; open "http://localhost:8787") &
caffeinate -dimsu node server.js
echo ""
read -r -p "Hệ thống đã dừng. Nhấn Enter để đóng..." _
