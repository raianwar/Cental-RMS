#!/usr/bin/env bash
# =============================================================================
# INSTALLER OTOMATIS UBUNTU 22.04 LTS VPS — SSC CENTRAL CLOUD RMS (7 AREA)
# Jalankan sebagai root / sudo:
#   sudo bash deploy_ubuntu22/install_ubuntu22.sh
# =============================================================================
set -euo pipefail

APP_DIR="/opt/ssc-central-rms"
SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"

echo "========================================================================"
echo "  INSTALLASI SSC CENTRAL CLOUD RMS DI UBUNTU 22.04 LTS VPS"
echo "========================================================================"

echo "[1/6] Update paket & instalasi Python3, Mosquitto MQTT Broker, Nginx..."
apt-get update -y
apt-get install -y python3 python3-venv python3-pip mosquitto mosquitto-clients nginx ufw openssl

echo "[2/6] Menyalin aplikasi ke ${APP_DIR}..."
mkdir -p "${APP_DIR}"
cp -r "${SCRIPT_DIR}/central_server.py" \
      "${SCRIPT_DIR}/areas_registry.json" \
      "${SCRIPT_DIR}/requirements.txt" \
      "${SCRIPT_DIR}/simulator_7_areas.py" \
      "${SCRIPT_DIR}/public" \
      "${APP_DIR}/"
mkdir -p "${APP_DIR}/data"

echo "[3/6] Membuat Python Virtual Environment & install paho-mqtt..."
python3 -m venv "${APP_DIR}/venv"
"${APP_DIR}/venv/bin/pip" install --upgrade pip
"${APP_DIR}/venv/bin/pip" install -r "${APP_DIR}/requirements.txt"
chown -R www-data:www-data "${APP_DIR}"

echo "[4/6] Konfigurasi Mosquitto MQTT Broker (Port 1883 MQTT & Port 8883 MQTTS TLS)..."
mkdir -p /etc/mosquitto/certs
if [ ! -f /etc/mosquitto/certs/server.crt ]; then
  openssl req -new -x509 -days 3650 -nodes \
    -subj "/CN=ssc-central-rms" \
    -keyout /etc/mosquitto/certs/server.key \
    -out /etc/mosquitto/certs/server.crt
  chown mosquitto:mosquitto /etc/mosquitto/certs/server.key /etc/mosquitto/certs/server.crt
  chmod 600 /etc/mosquitto/certs/server.key
fi
cat <<'EOF' > /etc/mosquitto/conf.d/ssc_rms.conf
# Port 1883: Plain MQTT (untuk testing lokal / VPS tanpa TLS)
listener 1883 0.0.0.0
allow_anonymous true

# Port 8883: MQTTS TLS (kompatibel langsung dengan default APP_PLTS config.json)
listener 8883 0.0.0.0
certfile /etc/mosquitto/certs/server.crt
keyfile /etc/mosquitto/certs/server.key
allow_anonymous true
EOF
systemctl enable mosquitto
systemctl restart mosquitto

echo "[5/6] Memasang systemd service (ssc-central-rms) & Nginx Reverse Proxy..."
cp "${SCRIPT_DIR}/deploy_ubuntu22/ssc-central-rms.service" /etc/systemd/system/ssc-central-rms.service
systemctl daemon-reload
systemctl enable ssc-central-rms
systemctl restart ssc-central-rms

cp "${SCRIPT_DIR}/deploy_ubuntu22/nginx_ssc_central.conf" /etc/nginx/sites-available/ssc-central-rms
ln -sf /etc/nginx/sites-available/ssc-central-rms /etc/nginx/sites-enabled/ssc-central-rms
rm -f /etc/nginx/sites-enabled/default
nginx -t
systemctl enable nginx
systemctl restart nginx

echo "[6/6] Membuka Firewall UFW (SSH 22, HTTP 80, HTTPS 443, MQTT 1883/8883)..."
ufw allow 22/tcp || true
ufw allow 80/tcp || true
ufw allow 443/tcp || true
ufw allow 1883/tcp || true
ufw allow 8883/tcp || true

echo ""
echo "========================================================================"
echo "  INSTALASI SELESAI!"
echo "  - Dashboard Pusat : http://<IP-VPS-ANDA>"
echo "  - MQTT Broker     : <IP-VPS-ANDA>:1883  (Topik: ssc/+/+/telemetry)"
echo "  - Cek status      : sudo systemctl status ssc-central-rms"
echo "  - Cek log live    : sudo journalctl -u ssc-central-rms -f"
echo "========================================================================"
