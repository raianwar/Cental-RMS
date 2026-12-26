@echo off
setlocal
title "[WIZARD SETUP] Registrasi dan Konfigurasi Wilayah PLTS 3T"
color 0E

cd /d "%~dp0"

echo =====================================================================
echo    WIZARD SETUP ^& REGISTRASI WILAYAH PLTS HYBRID 3T (7 AREA)
echo =====================================================================
echo.
echo Membuka halaman visual konfigurasi wilayah di browser...
echo URL: http://localhost:8080/setup.html?edit=1
echo.

:: Cek apakah server sudah berjalan
tasklist /FI "IMAGENAME eq SSC_Dashboard.exe" 2>NUL | find /I /N "SSC_Dashboard.exe">NUL
if "%ERRORLEVEL%"=="0" (
    echo [OK] Server dashboard terdeteksi aktif.
    start "" "http://localhost:8080/setup.html?edit=1"
) else (
    echo [INFO] Server dashboard belum aktif. Memulai server...
    start "" "1_KLIK_MULAI_DASHBOARD.bat"
    ping 127.0.0.1 -n 4 >nul
    start "" "http://localhost:8080/setup.html?edit=1"
)

echo.
echo Jendela konfigurasi telah dibuka di browser web Anda.
echo Ikuti 5 langkah mudah pada layar untuk memilih wilayah dan test koneksi.
echo.
echo Tekan sembarang tombol untuk menutup jendela ini...
pause >nul
exit /b 0
