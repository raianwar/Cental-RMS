@echo off
title SSC Central Cloud RMS — 7 Area Web Server (Port 8090)
cd /d "%~dp0"
echo ========================================================================
echo   SSC CENTRAL CLOUD RMS - WEB SERVER 7 AREA PLTS HYBRID 3T
echo ========================================================================
echo   Dashboard : http://localhost:8090
echo   MQTT Port : 1883 (Built-in Mini Broker)
echo ========================================================================
start "" http://localhost:8090
python central_server.py
pause
