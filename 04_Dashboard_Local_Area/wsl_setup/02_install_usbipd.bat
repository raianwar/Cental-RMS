@echo off
:: ==============================================================================
:: install_usbipd.bat
:: Install usbipd-win agar COM port RS-485 bisa diakses dari WSL
:: Jalankan sebagai ADMINISTRATOR setelah WSL terinstall
:: ==============================================================================
echo.
echo  ╔══════════════════════════════════════════════════════╗
echo  ║   SSC Dashboard — usbipd-win Installer              ║
echo  ╚══════════════════════════════════════════════════════╝
echo.

net session >nul 2>&1
if %errorLevel% neq 0 (
    echo [ERROR] Jalankan sebagai Administrator!
    pause
    exit /b 1
)

echo [1/2] Install usbipd-win via winget...
winget install --id=dorssel.usbipd-win --accept-source-agreements --accept-package-agreements

echo.
echo [2/2] Install tools pendukung di WSL (Ubuntu)...
wsl -u root -- bash -c "apt-get update -qq && apt-get install -y linux-tools-generic hwdata && update-alternatives --install /usr/local/bin/usbip usbip /usr/lib/linux-tools/*-generic/usbip 20"

echo.
echo ══════════════════════════════════════════════════════════
echo  usbipd-win terinstall!
echo  Restart PC sekali lagi agar driver usbipd aktif.
echo  Selanjutnya jalankan: 03_attach_serial_port.bat
echo ══════════════════════════════════════════════════════════
echo.
pause
