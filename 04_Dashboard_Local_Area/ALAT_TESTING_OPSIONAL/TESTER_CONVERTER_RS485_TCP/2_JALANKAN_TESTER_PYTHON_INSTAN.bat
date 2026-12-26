@echo off
setlocal enabledelayedexpansion
title "[TESTER] Pengujian Converter RS485 to Modbus TCP - Python CLI"
color 0E

cd /d "%~dp0"

echo =====================================================================
echo    PENGUJIAN CONVERTER RS485 TO MODBUS TCP (192.168.1.1:502)
echo                   DIAGNOSTIK INSTAN PYTHON
echo =====================================================================
echo.

where python >nul 2>&1
if %errorlevel% neq 0 (
    color 0C
    echo [ERROR] Python tidak ditemukan di PATH sistem!
    pause
    exit /b 1
)

python test_converter_rs485.py

echo.
pause
