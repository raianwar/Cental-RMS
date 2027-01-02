@echo off
title Central Cloud RMS - Local Staging Server
echo ============================================================
echo   Menjalankan Local Staging Preview (READ-ONLY Live Data)
echo   Buka di browser: http://127.0.0.1:8090
echo ============================================================
cd /d "%~dp0"
python staging_server.py
pause
