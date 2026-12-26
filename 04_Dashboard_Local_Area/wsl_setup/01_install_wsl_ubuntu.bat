@echo off
:: ==============================================================================
:: install_wsl_ubuntu.bat
:: Script otomatis install WSL2 + Ubuntu di Windows 11
:: Jalankan sebagai ADMINISTRATOR
:: ==============================================================================
echo.
echo  ╔══════════════════════════════════════════════════════╗
echo  ║   SSC Dashboard — WSL2 + Ubuntu Auto Installer      ║
echo  ╚══════════════════════════════════════════════════════╝
echo.

:: Cek apakah dijalankan sebagai Administrator
net session >nul 2>&1
if %errorLevel% neq 0 (
    echo [ERROR] Script ini harus dijalankan sebagai Administrator!
    echo         Klik kanan file ini ^> "Run as administrator"
    pause
    exit /b 1
)

echo [1/3] Mengaktifkan fitur WSL dan Virtual Machine Platform...
dism.exe /online /enable-feature /featurename:Microsoft-Windows-Subsystem-Linux /all /norestart
dism.exe /online /enable-feature /featurename:VirtualMachinePlatform /all /norestart

echo.
echo [2/3] Menginstall WSL2 dengan Ubuntu...
wsl --install -d Ubuntu

echo.
echo [3/3] Set WSL2 sebagai default...
wsl --set-default-version 2

echo.
echo ══════════════════════════════════════════════════════════
echo  SELESAI! PC akan meminta RESTART.
echo  Setelah restart, Ubuntu akan terbuka otomatis dan
echo  meminta Anda membuat username + password Linux.
echo ══════════════════════════════════════════════════════════
echo.
pause
