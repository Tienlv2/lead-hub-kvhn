@echo off
rem Thang Long Hub v4 - khoi dong tren may Windows (bam dup file nay)
chcp 65001 >nul
cd /d "%~dp0"
echo ==============================================
echo  Thăng Long Hub v4 · Phòng điều hành Digital Worker
echo ==============================================

where node >nul 2>nul
if errorlevel 1 (
  echo Máy chưa có Node.js. Đang mở trang tải về, cài bản LTS rồi bấm đúp lại file này.
  start "" https://nodejs.org/en/download
  pause
  exit /b 1
)
for /f %%v in ('node -p "process.versions.node.split('.')[0]"') do set NODE_MAJOR=%%v
if %NODE_MAJOR% LSS 18 (
  echo Node.js quá cũ. Cần bản 18 trở lên, cài bản LTS mới tại nodejs.org.
  start "" https://nodejs.org/en/download
  pause
  exit /b 1
)

rem Bản mới tải về chưa có .env: lấy lại bản sao trong thư mục dữ liệu cố định
if not exist .env if exist "%USERPROFILE%\ThangLongHub-data\.env" (
  copy /y "%USERPROFILE%\ThangLongHub-data\.env" .env >nul
  echo Đã lấy lại cấu hình .env từ %USERPROFILE%\ThangLongHub-data
)
echo Dữ liệu Hub lưu ở %USERPROFILE%\ThangLongHub-data ^(cập nhật bản mới không mất dữ liệu^).
if not exist .env (
  echo.
  echo Lần chạy đầu: cần khóa API của đội.
  echo Lấy ở https://chungket.aithucchien.ftel.info/team/api, mục Khóa API của đội, bấm Sao chép.
  set /p KEY=Dán khóa API rồi nhấn Enter ^(để trống nếu chỉ muốn chạy giả lập^):
  powershell -NoProfile -Command "$k = ($env:KEY + '').Trim(); (Get-Content .env.example) -replace '^BTC_API_KEY=.*', ('BTC_API_KEY=' + $k) | Set-Content -Encoding UTF8 .env"
  echo Đã lưu khóa vào hub4\.env ^(chỉ nằm trên máy này^).
)

echo.
echo Đang chạy. Giữ cửa sổ này mở trong suốt buổi thi; đóng cửa sổ là dừng hệ thống.
start "" http://localhost:8787
node server.js
echo.
echo Hệ thống đã dừng.
pause
