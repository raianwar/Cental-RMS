@echo off
setlocal
title "[DIAGNOSTIK] Cek Koneksi Jaringan & Modbus TCP - SSC PLTS"
color 0E

cd /d "%~dp0"

echo =====================================================================
echo   DIAGNOSTIK JARINGAN - SSC PLTS DASHBOARD (10.10.10.0/24)
echo   Cek IP statis PC, ping, ^& probe Modbus port 502 ke PLC ^& Converter
echo   (Tidak perlu mematikan dashboard, bisa dijalankan kapan saja)
echo =====================================================================
echo.

if exist "%~dp0_internal\diagnostik_jaringan.ps1" (
    powershell -NoProfile -ExecutionPolicy Bypass -File "%~dp0_internal\diagnostik_jaringan.ps1"
) else (
    powershell -NoProfile -ExecutionPolicy Bypass -File "%~dp0diagnostik_jaringan.ps1"
)

echo.
echo Tekan sembarang tombol untuk keluar...
pause >nul
