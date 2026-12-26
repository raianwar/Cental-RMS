@echo off
setlocal
title "[SSC PLTS] Hapus Auto-Start Windows"
color 0C

cd /d "%~dp0"

echo =====================================================================
echo       MENGHAPUS LAYANAN AUTO-START WINDOWS
echo =====================================================================
echo.

schtasks /delete /tn "SSC_PLTS_SCADA_AutoStart" /f >nul 2>&1
echo       [OK] Task Scheduler "SSC_PLTS_SCADA_AutoStart" dihapus.

powershell -NoProfile -ExecutionPolicy Bypass -Command ^
    "$userStartup = [Environment]::GetFolderPath('Startup'); " ^
    "$p = Join-Path $userStartup 'SSC_PLTS_SCADA.lnk'; " ^
    "if (Test-Path $p) { Remove-Item $p -Force; Write-Host '      [OK] Shortcut Startup dihapus.' }; " ^
    "$desktop = [Environment]::GetFolderPath('Desktop'); " ^
    "$d = Join-Path $desktop 'SSC PLTS Dashboard.lnk'; " ^
    "if (Test-Path $d) { Remove-Item $d -Force; Write-Host '      [OK] Ikon Desktop dihapus.' }"

echo.
echo =====================================================================
echo  Auto-start SUDAH DICABUT. Jalankan manual via
echo  1_KLIK_MULAI_DASHBOARD.bat saat ingin memulai dashboard.
echo  Untuk mengaktifkan lagi: jalankan PASANG_AUTOSTART_WINDOWS.bat
echo =====================================================================
echo.
pause
