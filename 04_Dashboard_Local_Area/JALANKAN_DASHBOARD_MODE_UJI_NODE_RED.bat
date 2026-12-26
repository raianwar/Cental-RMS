@echo off
title APP_PLTS Mode Uji Node-RED (Port 502 dan 5020)
:: Tutup proses SSC_Dashboard lama agar tidak bentrok MQTT Client-ID (ssc-edge-area-01)
taskkill /F /IM SSC_Dashboard.exe >nul 2>&1
timeout /t 1 /nobreak >nul

cd /d "%~dp0APP_PLTS"
set INVERTER_GW_HOST=127.0.0.1
set INVERTER_GW_PORT=5020
set INVERTER_GW_PROTO=modbus_tcp
start "" http://localhost:8080
.\SSC_Dashboard.exe
pause
