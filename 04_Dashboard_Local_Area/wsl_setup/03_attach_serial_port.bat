@echo off
:: ==============================================================================
:: attach_serial_port.bat
:: Forward USB RS-485 (COM port) dari Windows ke WSL
:: Jalankan sebagai ADMINISTRATOR setiap kali adapter RS-485 dicabut-pasang
:: ==============================================================================
echo.
echo  ╔══════════════════════════════════════════════════════╗
echo  ║   SSC Dashboard — Attach RS-485 USB ke WSL          ║
echo  ╚══════════════════════════════════════════════════════╝
echo.

net session >nul 2>&1
if %errorLevel% neq 0 (
    echo [ERROR] Jalankan sebagai Administrator!
    pause
    exit /b 1
)

echo [INFO] Daftar semua USB device yang terdeteksi:
echo.
usbipd list
echo.
echo ──────────────────────────────────────────────────────────
echo  Cari adapter RS-485 Anda di daftar di atas.
echo  Biasanya bernama: "USB Serial", "CH340", "CP210x", "FTDI"
echo  Catat BUSID-nya (contoh: 1-3, 2-5, dsb)
echo ──────────────────────────────────────────────────────────
echo.

set /p BUSID="Masukkan BUSID adapter RS-485 Anda (contoh: 1-3): "

echo.
echo [1/2] Bind device BUSID %BUSID% ke usbipd...
usbipd bind --busid %BUSID%

echo.
echo [2/2] Attach ke WSL...
usbipd attach --wsl --busid %BUSID%

echo.
echo [INFO] Verifikasi di dalam WSL — device harus muncul sebagai /dev/ttyUSB0:
wsl -- bash -c "ls -la /dev/ttyUSB* 2>/dev/null || echo 'Device belum terdeteksi, coba ulangi'"

echo.
echo ══════════════════════════════════════════════════════════
echo  Jika muncul /dev/ttyUSB0 = SUKSES!
echo  Selanjutnya jalankan dashboard dengan:
echo    wsl
echo    cd /mnt/c/ssc-dashboard
echo    python3 server.py
echo ══════════════════════════════════════════════════════════
echo.
pause
