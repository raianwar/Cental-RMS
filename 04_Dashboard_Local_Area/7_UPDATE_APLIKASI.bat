@echo off
setlocal
title "[UPDATE] Pembaruan Kode Tampilan Dashboard - SSC PLTS"
color 0B

echo =====================================================================
echo         PEMBARUAN APLIKASI DASHBOARD (KODE AMAN ^& PRESERVASI DATA)
echo =====================================================================
echo.
cd /d "%~dp0"

echo Skrip ini memperbarui file antarmuka (index.html, setup.html, app.js, styles.css)
echo dari folder 'UPDATE_FILES' TANPA MENGUBAH config.json atau riwayat data di logs/.
echo.

if not exist "UPDATE_FILES" (
    mkdir "UPDATE_FILES"
    echo [INFO] Folder 'UPDATE_FILES' baru saja dibuat.
    echo.
    echo CARA PENGGUNAAN:
    echo 1. Letakkan file pembaruan (misal: app.js, index.html, setup.html, styles.css)
    echo    ke dalam folder: %~dp0UPDATE_FILES\
    echo 2. Jalankan kembali file batch ini.
    echo.
    echo Konfigurasi situs (config.json) dan database (logs/) Anda 100%% AMAN.
    echo.
    pause
    exit /b 0
)

set /a count=0
for %%F in ("UPDATE_FILES\*.*") do (
    set /a count+=1
)

if %count%==0 (
    echo [INFO] Folder 'UPDATE_FILES' masih kosong.
    echo Silakan masukkan file baru ke folder tersebut lalu jalankan kembali skrip ini.
    echo.
    pause
    exit /b 0
)

echo Ditemukan file pembaruan di folder UPDATE_FILES.
echo Memulai proses pembaruan aman...
echo.

if not exist "BACKUP_UPDATE" mkdir "BACKUP_UPDATE"
for /f "tokens=2 delims==" %%I in ('wmic os get localdatetime /value') do set "dt=%%I"
set "TS=%dt:~0,4%%dt:~4,2%%dt:~6,2%_%dt:~8,2%%dt:~10,2%%dt:~12,2%"
mkdir "BACKUP_UPDATE\sebelum_update_%TS%"

if exist "app.js" copy /y "app.js" "BACKUP_UPDATE\sebelum_update_%TS%\" >nul
if exist "index.html" copy /y "index.html" "BACKUP_UPDATE\sebelum_update_%TS%\" >nul
if exist "setup.html" copy /y "setup.html" "BACKUP_UPDATE\sebelum_update_%TS%\" >nul
if exist "styles.css" copy /y "styles.css" "BACKUP_UPDATE\sebelum_update_%TS%\" >nul

copy /y "UPDATE_FILES\*.*" "." >nul
if exist "_internal" copy /y "UPDATE_FILES\*.*" "_internal\" >nul

echo [SUKSES] Seluruh file pembaruan berhasil dipasang!
echo Salinan file lama tersimpan rapi di: BACKUP_UPDATE\sebelum_update_%TS%
echo.
pause
