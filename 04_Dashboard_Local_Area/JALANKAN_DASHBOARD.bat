@echo off
title SSC PLTS Hybrid - Local Area SCADA Dashboard
color 0A
cd /d "%~dp0"

echo ======================================================================
echo   SSC PLTS HYBRID - LOCAL AREA SCADA ^& RMS DASHBOARD
echo ======================================================================
echo.
echo [1/2] Menyiapkan server dashboard...
echo [2/2] Membuka browser di http://localhost:8080 ...
start http://localhost:8080

echo.
echo Server aktif melayani request. Jangan tutup jendela ini selama
echo dashboard digunakan! Tekan Ctrl+C untuk menghentikan.
echo ======================================================================
echo.

python server.py

if %ERRORLEVEL% NEQ 0 (
    echo.
    echo [ERROR] Terjadi kendala saat menjalankan server.
    pause
)
