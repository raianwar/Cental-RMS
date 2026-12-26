@echo off
setlocal
title "[SIMULATOR PLC M241] Python Modbus TCP Server"
color 0E

:: Cek Administrator untuk binding port 502
net session >nul 2>&1
if %errorlevel% neq 0 (
    echo [INFO] Menyiapkan hak akses Administrator untuk port 502...
    powershell -Command "Start-Process cmd -ArgumentList '/c \"\"%~f0\"\"' -Verb RunAs"
    exit /b
)

cd /d "%~dp0"

echo =====================================================================
echo    SIMULATOR STANDALONE PLC SCHNEIDER MODICON M241 (PORT 502)
echo =====================================================================
echo.

where python >nul 2>&1
if %errorlevel% neq 0 (
    color 0C
    echo [ERROR] Python tidak terdeteksi di PATH!
    pause
    exit /b 1
)

python "simulator_plc_m241.py"

if errorlevel 1 (
    echo.
    echo Simulator berhenti dengan error.
    pause
)
