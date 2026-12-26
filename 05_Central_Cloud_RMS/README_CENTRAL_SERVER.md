# SSC Central Cloud RMS — Web Server Pusat 7 Area PLTS Hybrid 3T

Web server terpusat untuk menggabungkan dan memantau seluruh **7 Area PLTS Hybrid 3T (Total 1,100 kWp / 1.1 MWp)** dari **Klaster W3 (Maluku / Kepulauan Tanimbar)** dan **Klaster W5 (NTB & NTT / Kepulauan Flores)** dalam satu dashboard real-time.

---

## 1. Uji Coba Lokal (PC Windows)
1. Jalankan **`1_JALANKAN_CENTRAL_SERVER.bat`** (membuka dashboard di `http://localhost:8090` dan mengaktifkan Built-in Mini MQTT Broker di port `1883`).
2. Untuk simulasi ke-7 area mengirim data serentak, jalankan **`2_JALANKAN_SIMULATOR_7_AREA.bat`**.
3. Klik salah satu pin di peta atau kartu area untuk membuka **Detail Perangkat (Inverter, Baterai BESS, LVMDP PM2230, PLC M241, Weather Station & Alarm)**.

---

## 2. Deployment Production di VPS Ubuntu 22.04 LTS

### Langkah Upload & Install (1 Perintah):
1. Upload folder `05_Central_Cloud_RMS` ke VPS Ubuntu 22 Anda (misal via `scp` atau WinSCP ke `/root/05_Central_Cloud_RMS`).
2. Jalankan installer otomatis:
   ```bash
   cd /root/05_Central_Cloud_RMS
   sudo bash deploy_ubuntu22/install_ubuntu22.sh
   ```
3. Skrip ini otomatis menginstal:
   - **Mosquitto MQTT Broker** (port `1883`)
   - **Python VirtualEnv + `central_server.py`** sebagai **systemd service** (`ssc-central-rms`) yang otomatis menyala saat VPS reboot
   - **Nginx Reverse Proxy** di port `80` (siap ditambah HTTPS Certbot: `sudo certbot --nginx -d domain-anda.com`)
   - Aturan firewall **UFW** untuk port `80`, `443`, `1883`, dan `8883`

### Menghubungkan PC Lokal 7 Area ke VPS Ubuntu 22:
Pada masing-masing PC lokal (`04_Dashboard_Local_Area/config.json`), pastikan bagian `"mqtt"` mengarah ke IP / Domain VPS Anda:
```json
"mqtt": {
  "enabled": true,
  "brokerHost": "IP_ATAU_DOMAIN_VPS_ANDA",
  "port": 1883,
  "useTls": false,
  "topicTelemetry": "ssc/w3/labobar/telemetry",
  "publishIntervalSec": 3
}
```
*(Untuk keamanan produksi dengan SSL/TLS port 8883 + username/password Mosquitto, cukup aktifkan `password_file` & sertifikat Let's Encrypt di `/etc/mosquitto/conf.d/ssc_rms.conf`.)*
