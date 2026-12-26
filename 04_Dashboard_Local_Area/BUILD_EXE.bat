@echo off
title Build SSC Dashboard ke .exe
color 0B
cd /d "%~dp0"

echo ======================================================================
echo   PEMBUATAN EXECUTABLE (.EXE) - SSC PLTS LOCAL DASHBOARD
echo ======================================================================
echo.
echo Memeriksa dan menginstall PyInstaller jika belum ada...
python -m pip install pyinstaller pyserial

echo.
echo Memulai proses compile server.py -> SSC_Dashboard.exe ...
echo (Proses ini membutuhkan waktu sekitar 1 - 2 menit)
echo.

python -m PyInstaller --noconfirm --onedir --console ^
    --name "SSC_Dashboard" ^
    --add-data "index.html;." ^
    --add-data "setup.html;." ^
    --add-data "styles.css;." ^
    --add-data "app.js;." ^
    --add-data "config.json;." ^
    --add-data "CONFIG_7_WILAYAH;CONFIG_7_WILAYAH" ^
    server.py

if %ERRORLEVEL% EQU 0 (
    echo.
    echo ======================================================================
    echo   [SUKSES] BUILD BERHASIL!
    echo ======================================================================
    echo Folder hasil executable tersimpan di:
    echo   dist\SSC_Dashboard\
    echo.
    echo File utama yang dijalankan:
    echo   dist\SSC_Dashboard\SSC_Dashboard.exe
    echo.
    echo Folder "dist\SSC_Dashboard\" ini PORTABLE (bisa dicopy ke flashdisk
    echo dan dijalankan di PC lapangan manapun tanpa perlu install Python)!
    echo ======================================================================
) else (
    echo.
    echo [GAGAL] Terjadi kesalahan saat proses build PyInstaller.
)

pause
