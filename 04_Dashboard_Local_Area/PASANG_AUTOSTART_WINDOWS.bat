@echo off
setlocal
title "[SSC PLTS] Pasang Auto-Start Windows"
color 0A

cd /d "%~dp0"

echo =====================================================================
echo       MEMASANG LAYANAN AUTO-START WINDOWS
echo       (Task Scheduler ONLOGON + Shortcut Startup + Ikon Desktop)
echo =====================================================================
echo.

:: 1. Task Scheduler: jalankan dashboard saat logon Windows (HIGHEST)
schtasks /create /tn "SSC_PLTS_SCADA_AutoStart" /tr "\"%~dp01_KLIK_MULAI_DASHBOARD.bat\"" /sc ONLOGON /rl HIGHEST /f >nul 2>&1
if %errorlevel%==0 (
    echo       [OK] Task Scheduler "SSC_PLTS_SCADA_AutoStart" terpasang (ONLOGON, Highest).
) else (
    echo       [!] Task Scheduler gagal dibuat (perlu Administrator).
)

:: 2. Shortcut di folder Startup Windows
powershell -NoProfile -ExecutionPolicy Bypass -Command ^
    "$ws = New-Object -ComObject WScript.Shell; " ^
    "$userStartup = [Environment]::GetFolderPath('Startup'); " ^
    "if ($userStartup) { " ^
    "    $s1 = $ws.CreateShortcut(\"$userStartup\SSC_PLTS_SCADA.lnk\"); " ^
    "    $s1.TargetPath = '%~dp01_KLIK_MULAI_DASHBOARD.bat'; " ^
    "    $s1.WorkingDirectory = '%~dp0'; " ^
    "    $s1.Description = 'Auto-Start SCADA PLTS Hybrid SSC'; " ^
    "    $s1.Save(); " ^
    "}; " ^
    "$desktop = [Environment]::GetFolderPath('Desktop'); " ^
    "if ($desktop) { " ^
    "    $s2 = $ws.CreateShortcut(\"$desktop\SSC PLTS Dashboard.lnk\"); " ^
    "    $s2.TargetPath = '%~dp01_KLIK_MULAI_DASHBOARD.bat'; " ^
    "    $s2.WorkingDirectory = '%~dp0'; " ^
    "    $s2.Description = 'SSC PLTS Hybrid - Local Area SCADA Dashboard'; " ^
    "    $s2.Save(); " ^
    "}"
echo       [OK] Shortcut Startup ^& Ikon Desktop terpasang.

echo.
echo =====================================================================
echo  Auto-start SUDAH AKTIF. Saat PC gardu dihidupkan / di-restart,
echo  dashboard SCADA akan otomatis menyala dan terbuka di browser.
echo =====================================================================
echo.
pause
