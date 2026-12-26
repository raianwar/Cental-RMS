@echo off
setlocal
title "[DIAGNOSTIK] Cek Koneksi Device & Hardware - SSC PLTS"
color 0E

cd /d "%~dp0"

echo =====================================================================
echo   DIAGNOSTIK 1: Jaringan ^& Modbus TCP (PLC + PUSR Converter)
echo =====================================================================
echo.
if exist "%~dp0_internal\diagnostik_jaringan.ps1" (
    powershell -NoProfile -ExecutionPolicy Bypass -File "%~dp0_internal\diagnostik_jaringan.ps1"
) else (
    powershell -NoProfile -ExecutionPolicy Bypass -File "%~dp0diagnostik_jaringan.ps1"
)

echo.
echo =====================================================================
echo   DIAGNOSTIK 2: Perangkat ^& Handshake Modbus per-device
echo =====================================================================
echo.
if exist "%~dp0_internal\diagnostik_hardware.ps1" (
    powershell -NoProfile -ExecutionPolicy Bypass -File "%~dp0_internal\diagnostik_hardware.ps1"
) else (
    powershell -NoProfile -ExecutionPolicy Bypass -File "%~dp0diagnostik_hardware.ps1"
)

echo.
echo Tekan sembarang tombol untuk keluar...
pause >nul
