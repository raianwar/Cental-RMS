@echo off
title UJI PENGIRIMAN DATA TELEMETRI 7 AREA KE INTERNET CLOUD
color 0B
cd /d "%~dp0"

echo ======================================================================
echo   UJI TRANSMISI TELEMETRI 7 WILAYAH PLTS HYBRID LEWAT INTERNET
echo ======================================================================
echo.
echo Memeriksa modul paho-mqtt...
python -c "import paho.mqtt.client" >nul 2>&1
if %ERRORLEVEL% NEQ 0 (
    echo Menginstall paho-mqtt...
    python -m pip install paho-mqtt
)

echo.
python TEST_UPLINK_7_AREA_INTERNET.py
pause
