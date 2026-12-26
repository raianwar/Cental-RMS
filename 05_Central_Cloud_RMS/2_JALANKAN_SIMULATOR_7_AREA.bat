@echo off
title SSC Simulator 7 Area MQTT Uplink
cd /d "%~dp0"
echo ========================================================================
echo   SIMULATOR UPLINK MQTT 7 AREA -> CENTRAL CLOUD RMS (127.0.0.1:1883)
echo ========================================================================
python simulator_7_areas.py
pause
