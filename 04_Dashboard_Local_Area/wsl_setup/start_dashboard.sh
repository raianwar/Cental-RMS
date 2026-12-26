#!/bin/bash
# ==============================================================================
# start_dashboard.sh
# Script startup SSC Dashboard — dipanggil otomatis saat Windows boot
# Letakkan di dalam WSL: ~/start_dashboard.sh
# ==============================================================================

# Path project dashboard di WSL
# /mnt/c/ = drive C: Windows — sesuaikan path dengan lokasi folder di PC Anda
DASHBOARD_DIR="/mnt/c/ssc-dashboard"

# Virtual environment Python
VENV_PYTHON="$HOME/ssc-venv/bin/python3"

# File log startup
LOG_FILE="$DASHBOARD_DIR/logs/wsl_startup.log"

# Environment variables server
export MODBUS_PORT="/dev/ttyUSB0"
export MODBUS_BAUD="9600"
export WEB_PORT="8080"
export PLC_HOST="10.10.10.4"
export PLC_PORT="502"

# ─────────────────────────────────────────────────────────────────────────────

echo "===================================================================" | tee -a "$LOG_FILE"
echo " SSC Dashboard Startup — $(date '+%Y-%m-%d %H:%M:%S')" | tee -a "$LOG_FILE"
echo "===================================================================" | tee -a "$LOG_FILE"

# Tunggu sampai /dev/ttyUSB0 tersedia (maks 30 detik)
echo "[*] Menunggu serial port /dev/ttyUSB0..." | tee -a "$LOG_FILE"
WAIT=0
while [ ! -e /dev/ttyUSB0 ] && [ $WAIT -lt 30 ]; do
    sleep 1
    WAIT=$((WAIT + 1))
done

if [ -e /dev/ttyUSB0 ]; then
    echo "[+] Serial port /dev/ttyUSB0 terdeteksi." | tee -a "$LOG_FILE"
else
    echo "[!] PERINGATAN: /dev/ttyUSB0 tidak ditemukan." | tee -a "$LOG_FILE"
    echo "    Server tetap jalan — inverter akan tampil Offline." | tee -a "$LOG_FILE"
fi

# Pastikan folder logs ada
mkdir -p "$DASHBOARD_DIR/logs"

# Pindah ke direktori dashboard
cd "$DASHBOARD_DIR" || {
    echo "[ERROR] Folder $DASHBOARD_DIR tidak ditemukan!" | tee -a "$LOG_FILE"
    exit 1
}

echo "[*] Menjalankan server.py di $DASHBOARD_DIR ..." | tee -a "$LOG_FILE"
echo "[*] Dashboard aktif di: http://localhost:$WEB_PORT" | tee -a "$LOG_FILE"

# Jalankan server (output juga masuk ke log)
exec "$VENV_PYTHON" server.py 2>&1 | tee -a "$LOG_FILE"
