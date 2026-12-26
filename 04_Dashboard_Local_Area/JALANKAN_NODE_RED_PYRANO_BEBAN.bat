@echo off
title Node-RED Simulator: Pyranometer (5020) dan Beban Warga (502)
cd /d "%~dp0"
echo ========================================================================
echo   NODE-RED SIMULATOR: PYRANOMETER WP-2S (5020) DAN BEBAN WARGA (502)
echo   Editor Node-RED : http://localhost:1880
echo ========================================================================
start "" http://localhost:1880
call node-red "%~dp0SIMULATOR_PYRANO_DAN_BEBAN_NODE_RED.json"
pause
