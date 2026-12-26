@echo off
setlocal enabledelayedexpansion
title "[TESTER] Pengujian Converter RS485 to Modbus TCP - Node-RED"
color 0B

cd /d "%~dp0"

echo =====================================================================
echo    PENGUJIAN CONVERTER RS485 TO MODBUS TCP (192.168.1.1:502)
echo                  ENGINE: NODE-RED FLOW TESTER
echo =====================================================================
echo.
echo Memeriksa instalasi Node.js dan Node-RED...

where node >nul 2>&1
if %errorlevel% neq 0 (
    color 0C
    echo [ERROR] Node.js belum terinstall di komputer ini!
    echo Silakan install Node.js terlebih dahulu dari https://nodejs.org/
    echo ATAU gunakan penguji Python instan: "2_JALANKAN_TESTER_PYTHON_INSTAN.bat"
    echo.
    pause
    exit /b 1
)

echo [OK] Node.js terdeteksi.
echo.
echo Membuka antarmuka Node-RED di browser (http://localhost:1880)...
start /b cmd /c "ping 127.0.0.1 -n 4 >nul && start http://localhost:1880"

echo Menjalankan Node-RED Engine dengan Flow Pengujian Converter...
echo =====================================================================
echo  Target Converter : 192.168.1.1:502 (Switch DIEWU TXI181)
echo  Editor Flow      : http://localhost:1880
echo  Tab Flow         : PENGUJIAN CONVERTER RS485 TO MODBUS TCP
echo =====================================================================
echo.
echo CARA MENGUJI DI NODE-RED:
echo 1. Di browser (http://localhost:1880), buka tab "PENGUJIAN CONVERTER...".
echo 2. Klik tombol Inject kotak kecil di sebelah kiri:
echo    - "Uji Inverter 1 (Unit ID 1)"
echo    - "Uji Pyranometer (Unit ID 3)"
echo 3. Lihat tab "Debug" (ikon kumbang pojok kanan atas) untuk membaca
echo    hasil diagnosa apakah kabel A/B dan baudrate RS485 sudah tembus!
echo.
echo Tekan Ctrl+C untuk menutup tester jika sudah selesai.
echo.

node-red "%~dp0TESTER_CONVERTER_RS485_TCP_NODE_RED.json"
if errorlevel 1 (
    echo.
    echo Menjalankan fallback npx node-red...
    npx -y node-red "%~dp0TESTER_CONVERTER_RS485_TCP_NODE_RED.json"
)

pause
