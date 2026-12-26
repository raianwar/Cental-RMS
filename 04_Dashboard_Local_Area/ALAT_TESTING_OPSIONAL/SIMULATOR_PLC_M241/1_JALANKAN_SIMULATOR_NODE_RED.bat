@echo off
setlocal enabledelayedexpansion
title "[SIMULATOR PLC M241] Node-RED Modbus TCP Server"
color 0A

:: Cek Administrator (Port 502 membutuhkan izin sistem jika diperlukan)
net session >nul 2>&1
if %errorlevel% neq 0 (
    echo [INFO] Menyiapkan hak akses Administrator untuk port 502...
    powershell -Command "Start-Process cmd -ArgumentList '/c \"\"%~f0\"\"' -Verb RunAs"
    exit /b
)

cd /d "%~dp0"

echo =====================================================================
echo    SIMULATOR PLC SCHNEIDER MODICON M241 - NODE-RED (PORT 502)
echo =====================================================================
echo.
echo Memeriksa instalasi Node.js dan Node-RED...

where node >nul 2>&1
if %errorlevel% neq 0 (
    color 0C
    echo [ERROR] Node.js belum terinstall di komputer ini!
    echo Silakan install Node.js terlebih dahulu dari https://nodejs.org/
    pause
    exit /b 1
)

echo [OK] Node.js terdeteksi.
echo.
echo Membuka antarmuka Node-RED di browser (http://localhost:1880)...
start /b cmd /c "ping 127.0.0.1 -n 4 >nul && start http://localhost:1880"

echo Menjalankan Node-RED Engine...
echo =====================================================================
echo  IP Modbus TCP : 0.0.0.0:502 (Schneider M241 LVMDP Simulator)
echo  Editor Flow   : http://localhost:1880
echo  Tab Flow      : SIMULATOR PLC SCHNEIDER M241 (LVMDP)
echo =====================================================================
echo.
echo Tekan Ctrl+C untuk menghentikan simulator jika sudah selesai.
echo.

node-red "%~dp0SIMULATOR_PLC_SCHNEIDER_M241_NODE_RED.json"
if errorlevel 1 (
    echo.
    echo Menjalankan fallback npx node-red...
    npx -y node-red "%~dp0SIMULATOR_PLC_SCHNEIDER_M241_NODE_RED.json"
)

pause
