@echo off
:: ==============================================================================
:: register_task_scheduler.bat
:: Daftarkan autostart_wsl_dashboard.bat ke Windows Task Scheduler
:: Jalankan SATU KALI sebagai Administrator
:: ==============================================================================
echo.
echo  ╔══════════════════════════════════════════════════════╗
echo  ║   SSC Dashboard — Register Auto-Start Task           ║
echo  ╚══════════════════════════════════════════════════════╝
echo.

net session >nul 2>&1
if %errorLevel% neq 0 (
    echo [ERROR] Jalankan sebagai Administrator!
    pause
    exit /b 1
)

:: Path ke script autostart — sesuaikan jika folder berbeda
set SCRIPT_PATH=C:\ssc-dashboard\wsl_setup\05_autostart_wsl_dashboard.bat

echo [INFO] Mendaftarkan task ke Windows Task Scheduler...
echo [INFO] Script: %SCRIPT_PATH%
echo.

schtasks /create ^
  /tn "SSC Dashboard Autostart" ^
  /tr "\"%SCRIPT_PATH%\"" ^
  /sc ONLOGON ^
  /delay 0000:20 ^
  /rl HIGHEST ^
  /f

echo.
if %errorLevel% equ 0 (
    echo ══════════════════════════════════════════════════════════
    echo  Task berhasil didaftarkan!
    echo  Dashboard akan otomatis jalan setiap kali Windows login.
    echo.
    echo  Untuk cek / edit: buka Task Scheduler ^> SSC Dashboard Autostart
    echo  Untuk hapus task: schtasks /delete /tn "SSC Dashboard Autostart" /f
    echo ══════════════════════════════════════════════════════════
) else (
    echo [ERROR] Gagal mendaftarkan task. Cek path script sudah benar.
)
echo.
pause
