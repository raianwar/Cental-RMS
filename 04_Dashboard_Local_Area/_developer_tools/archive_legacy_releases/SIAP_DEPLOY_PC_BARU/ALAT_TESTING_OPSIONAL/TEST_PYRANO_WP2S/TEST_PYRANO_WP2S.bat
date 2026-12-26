@echo off
title UJI SENSOR PYRANOMETER WP-2S (COM3)
color 0b
echo =======================================================================
echo          ALAT UJI REAL-TIME SENSOR PYRANOMETER WP-2S (COM3)
echo =======================================================================
echo Menghubungkan ke USB Serial RS485 CH340 pada COM3 (9600 8N1)...
echo.
python TEST_PYRANO_WP2S.py
pause

