@echo off
setlocal
title "[SIMULATOR CLOUD VPS] Server Penerima Telemetri & Remote Control MQTT"
color 0A

cd /d "%~dp0"

echo =====================================================================
echo       SIMULATOR SERVER CLOUD VPS JAKARTA - PENERIMA TELEMETRI
echo           (UJI PENGIRIMAN DATA DARI AIO PC KE CLOUD RMS)
echo =====================================================================
echo.

:: Cek apakah Python terpasang
python --version >nul 2>&1
if %errorlevel% neq 0 (
    color 0C
    echo [ERROR] Python tidak terdeteksi di komputer ini!
    echo Harap jalankan di komputer/laptop yang memiliki Python terpasang.
    pause
    exit /b 1
)

echo [INFO] Menjalankan Server Simulator Cloud VPS di port 1883...
echo.

python "simulator_cloud_vps.py"

pause
