@echo off
setlocal enabledelayedexpansion
title "[SSC PLTS] SCADA - RMS Dashboard Server"
color 0B

cd /d "%~dp0"

:: 1. Cegah Program Berjalan Dobel (Single-Instance Protection)
tasklist /FI "IMAGENAME eq SSC_Dashboard.exe" 2>NUL | find /I /N "SSC_Dashboard.exe">NUL
if "%ERRORLEVEL%"=="0" (
    echo [INFO] Server SCADA sudah aktif berjalan.
    echo Membuka browser ke http://localhost:8080...
    start http://localhost:8080
    exit /b 0
)

:: 2. Cek Hak Akses Administrator untuk Jaringan dan Auto-Start
net session >nul 2>&1
if %errorlevel% neq 0 (
    echo [INFO] Menyiapkan hak akses Administrator Windows...
    powershell -Command "Start-Process cmd -ArgumentList '/c \"\"%~f0\"\"' -Verb RunAs"
    exit /b
)

echo =====================================================================
echo       SSC PLTS HYBRID - LOCAL AREA SCADA - RMS DASHBOARD
echo           (SISTEM DEPLOYMENT 1-KLIK LANGSUNG JALAN)
echo =====================================================================
echo.

:: 3. Verifikasi File Inti Executable
if not exist "SSC_Dashboard.exe" (
    color 0C
    echo [ERROR] File 'SSC_Dashboard.exe' tidak ditemukan di folder ini!
    echo Pastikan seluruh isi folder disalin secara lengkap.
    pause
    exit /b 1
)

if not exist "logs" mkdir "logs"

:: 4. Pasang Auto-Start Task Scheduler (Sekali jalan, tanpa ganda)
schtasks /create /tn "SSC_PLTS_SCADA_AutoStart" /tr "\"%~dp01_KLIK_MULAI_DASHBOARD.bat\"" /sc ONLOGON /rl HIGHEST /f >nul 2>&1

:: 5. Pengaturan IP Jaringan LAN 10.10.10.2 (Cek Instan 0.1 Detik)
:: Jika IP 10.10.10.2 sudah terpasang, lewati seketika.
:: Jika belum, pasang di latar belakang tanpa menghambat start server!
ipconfig | findstr "10.10.10.2" >nul 2>&1
if "%ERRORLEVEL%"=="0" (
    echo [OK] IP Jaringan 10.10.10.2 sudah terpasang aktif.
) else (
    echo [INFO] Memeriksa konfigurasi IP 10.10.10.2 di latar belakang...
    if exist "%~dp0_internal\setting_ip_lan_otomatis.ps1" (
        start /b powershell -NoProfile -ExecutionPolicy Bypass -File "%~dp0_internal\setting_ip_lan_otomatis.ps1" -Silent >nul 2>&1
    ) else if exist "%~dp0setting_ip_lan_otomatis.ps1" (
        start /b powershell -NoProfile -ExecutionPolicy Bypass -File "%~dp0setting_ip_lan_otomatis.ps1" -Silent >nul 2>&1
    )
)

echo.
echo [1/2] Menyiapkan browser ke http://localhost:8080...
start /b cmd /c "ping 127.0.0.1 -n 3 >nul && start http://localhost:8080"

echo [2/2] Menjalankan Server SCADA PLTS...
echo =====================================================================
echo  STATUS HARDWARE ^& KOMUNIKASI:
echo  - IP PC Dashboard    : 10.10.10.2 (Port Web: 8080)
echo  - Modbus Converter   : 10.10.10.6:502 (Inverter Deye Slave 1..N)
echo  - Pyranometer WP-2S  : USB to RS485 COM3 (Slave 1)
echo  - PLC Schneider M241 : 10.10.10.4:502 (LVMDP ^& Kontaktor Q0.4)
echo  - Simulator Lokal    : Mendukung auto-fallback localhost:502
echo =====================================================================
echo.
echo [SERVER BERJALAN AKTIF] Dashboard sedang dibuka di browser...
echo Jangan tutup jendela hitam ini selama monitoring berlangsung!
echo.

:: 6. Jalankan Server Dashboard Utama (Instan)
"SSC_Dashboard.exe"

if errorlevel 1 (
    echo.
    color 0C
    echo [PERINGATAN] Server berhenti dengan kode: %ERRORLEVEL%
    pause
)
