@echo off
:: ==============================================================================
:: autostart_wsl_dashboard.bat
:: Script Windows yang menjalankan WSL + dashboard otomatis saat boot
:: Daftarkan ke Task Scheduler Windows (lihat panduan di bawah)
:: ==============================================================================

:: Tunggu 20 detik setelah login agar WSL & network siap
timeout /t 20 /nobreak > nul

:: ── 1. Attach USB RS-485 ke WSL (jalankan usbipd) ─────────────────────────
:: Ganti BUSID dengan BUSID adapter RS-485 Anda (hasil dari 03_attach_serial_port.bat)
:: Contoh: 1-3, 2-5, 1-7
set RS485_BUSID=1-3

echo [%time%] Attaching USB RS-485 (BUSID: %RS485_BUSID%) ke WSL... >> "%USERPROFILE%\ssc_autostart.log"
usbipd bind --busid %RS485_BUSID% >> "%USERPROFILE%\ssc_autostart.log" 2>&1
usbipd attach --wsl --busid %RS485_BUSID% >> "%USERPROFILE%\ssc_autostart.log" 2>&1

:: Tunggu usbipd selesai attach
timeout /t 5 /nobreak > nul

:: ── 2. Jalankan dashboard di WSL (background, tanpa jendela terminal) ──────
echo [%time%] Starting SSC Dashboard di WSL... >> "%USERPROFILE%\ssc_autostart.log"
wsl -u %USERNAME% -- bash -c "nohup bash ~/start_dashboard.sh > /dev/null 2>&1 &"

echo [%time%] Dashboard started. >> "%USERPROFILE%\ssc_autostart.log"
