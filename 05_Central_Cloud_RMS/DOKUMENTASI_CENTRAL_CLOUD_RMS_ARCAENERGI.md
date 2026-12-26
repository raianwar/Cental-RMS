# Dokumentasi Sistem Central Cloud RMS — 7 Area PLTS Hybrid 3T (`https://arcaenergi.id`)

**Proyek**: Sistem Monitoring Terpusat (SCADA / Remote Monitoring System) 7 Wilayah PLTS Hybrid 3T (Total Kapasitas **1,100 kWp / 1.10 MWp** & BESS **7,966.72 kWh / 7.97 MWh**)  
**Pelaksana**: PT. Surya Semesta Cemerlang (SSC) & Tri Mitra Otomasi (TMO)  
**Domain Produksi**: **`https://arcaenergi.id`**  
**Tanggal Dokumentasi**: 6 Desember 2026

---

## 1. Spesifikasi Server Cloud & Infrastruktur VPS

| Parameter | Keterangan |
|---|---|
| **Provider VPS** | Rumahweb Cloud VPS XL (Region: TechnoVillage / TVI) |
| **Hostname / ID** | `server1.arcaenergi.id` (VPS ID: `44141`) |
| **IP Publik (IPv4)** | `202.10.36.201` |
| **Domain Resmi** | `https://arcaenergi.id` (A Record → `202.10.36.201`) |
| **Sistem Operasi** | Ubuntu 22.04 LTS (64-bit) — Zona Waktu: `Asia/Jakarta` (WIB) |
| **Hardware VPS** | 4 vCPU, 8 GB RAM, 160 GB SSD |
| **SSL / HTTPS** | Let's Encrypt via Certbot (Auto-Redirect HTTP → HTTPS & Auto-Renew) |
| **Web Reverse Proxy** | Nginx (`:80` / `:443` → `http://127.0.0.1:8090`) |
| **MQTT Broker** | Eclipse Mosquitto (`:8883` MQTTS TLS & `:1883` MQTT Plain) |
| **Backend Server** | Python 3 (`/opt/ssc-central-rms/central_server.py`, systemd `ssc-central-rms`) |
| **Database** | SQLite 3 (`/opt/ssc-central-rms/data/central_rms.db`) |

---

## 2. Arsitektur Komunikasi End-to-End

```text
[7 Lokasi PC Lokal (APP_PLTS / SSC_Dashboard.exe)]
  ├── Modbus TCP/RTU: Inverter Deye, Baterai BMS, PLC Schneider M241, PM2230, Pyranometer WP-2S
  └── Auto-Publish Telemetri tiap 3 detik (MQTTS TLS Port 8883)
                    │
                    ▼
       [VPS Ubuntu 22 — arcaenergi.id (202.10.36.201)]
         ├── Mosquitto MQTT Broker (Port 8883 TLS & 1883 Plain)
         ├── ssc-central-rms (central_server.py + SQLite central_rms.db)
         └── Nginx Reverse Proxy + SSL Let's Encrypt (Port 443 HTTPS)
                    │
                    ▼
    [Browser Operator / Klien — https://arcaenergi.id]
      ├── Tab 1: Overview 7 Wilayah (Grafik, Cuaca, Battery Health, Performance, Status PLTS)
      └── Tab 2: Peta Interaktif (OSM/Satelit) & Kartu 7 Area + Detail Perangkat
```

### Port Firewall (UFW) yang Dibuka di VPS
* **`22/TCP`**: SSH Admin (mendukung autentikasi SSH Key `ed25519`)
* **`80/TCP`**: HTTP (otomatis redirect ke HTTPS `443`)
* **`443/TCP`**: HTTPS Dashboard Pusat (`https://arcaenergi.id`)
* **`1883/TCP`**: MQTT Plain (untuk testing / jalur non-TLS)
* **`8883/TCP`**: **MQTTS TLS** (jalur terenkripsi utama untuk ke-7 PC Area)

---

## 3. Registrasi 7 Wilayah PLTS, Koordinat GPS, Topik MQTT & Zona Waktu

| Area ID | Nama Desa / Lokasi | Klaster | Zona Waktu | Kapasitas PV / BESS | Koordinat GPS (`lat, lng`) | Topik MQTT Telemetri |
|---|---|---|---|---|---|---|
| `area-01` | **Desa Labobar** *(Pulau Labobar, Kep. Tanimbar)* | W3 (Maluku) | **WIT** (`Asia/Jayapura`) | 160 kWp / 1,228.80 kWh (4 Inv) | `-7.2269, 131.3858` | `ssc/w3/labobar/telemetry` |
| `area-02` | **Desa Nurkat** *(Pulau Maru, Kep. Tanimbar)* | W3 (Maluku) | **WIT** (`Asia/Jayapura`) | 160 kWp / 1,228.80 kWh (4 Inv) | `-6.8947, 131.4861` | `ssc/w3/nurkat/telemetry` |
| `area-04` | **Desa Romnus** *(Kec. Wuar Labobar, Kep. Tanimbar)* | W3 (Maluku) | **WIT** (`Asia/Jayapura`) | 120 kWp / 921.60 kWh (3 Inv) | `-7.3125, 131.4390` | `ssc/w3/romnus/telemetry` |
| `area-05` | **Desa Lingada** *(Kec. Wuar Labobar, Kep. Tanimbar)* | W3 (Maluku) | **WIT** (`Asia/Jayapura`) | 120 kWp / 921.60 kWh (3 Inv) | `-7.3450, 131.4250` | `ssc/w3/lingada/telemetry` |
| `area-03` | **Desa Natahabe Woja** *(Desa Lidi, Pulau Palue, Kab. Sikka)* | W5 (NTT) | **WITA** (`Asia/Makassar`) | 150 kWp / 1,075.20 kWh (4 Inv) | `-8.3385, 121.7395` | `ssc/w5/woja/telemetry` |
| `area-06` | **Desa Langaliwu** *(Desa Lidi, Pulau Palue, Kab. Sikka)* | W5 (NTT) | **WITA** (`Asia/Makassar`) | 140 kWp / 901.12 kWh (3 Inv) | `-8.3440, 121.7445` | `ssc/w5/langaliwu/telemetry` |
| `area-07` | **Desa Samparong** *(Pulau Sukun, Kec. Alok, Kab. Sikka)* | W5 (NTT) | **WITA** (`Asia/Makassar`) | 250 kWp / 1,689.60 kWh (5 Inv) | `-8.1157, 122.1213` | `ssc/w5/samparong/telemetry` |

> **Total Armada (Fleet)**: **7 Wilayah** | **26 Unit Inverter Deye** | **26 Unit Baterai BESS** | **1,100 kWp (1.10 MWp)** | **7,966.72 kWh (7.97 MWh) BESS**

---

## 4. Fitur & Fungsi Halaman Dashboard Pusat

### Header & Multi-Timezone Bar
* **Status MQTT Broker**: Indikator live koneksi broker pusat (`MQTT Aktif`).
* **3 Jam Live Indonesia**: Menampilkan waktu serentak **`WIB • Pusat`**, **`WITA • W5 NTT`**, dan **`WIT • W3 Maluku`** agar operator langsung memahami perbedaan fase matahari antar klaster.
* **Tema Dark / Light Mode**: Dapat diganti kapan saja dan otomatis menyesuaikan warna grafik & peta.

### Tab 1: `📊 Overview 7 Wilayah`
1. **Executive KPI Strip (5 Kartu)**: Total Daya Solar PV Fleet (kW & % utilisasi), Total Beban Warga (kW & kWh hari ini), Rata-rata SOC Baterai BESS (% & arus kW), Total Produksi Energi Hari Ini (kWh & neraca surplus/defisit), serta Status Koneksi (`X/7 Online`) & Proteksi Alarm.
2. **Grafik Gabungan 7 Wilayah (Chart.js)**:
   * *Tren Daya & Radiasi Fleet*: Grafik garis real-time & historis (`1 Jam`, `6 Jam`, `24 Jam`) gabungan `Total PV (kW)`, `Total Beban Warga (kW)`, dan `Radiasi Rata-rata (W/m²)`.
   * *Perbandingan Daya PV vs Beban per Wilayah*: Grafik batang komparasi lintas 7 desa.
3. **Keadaan Cuaca 7 Wilayah**: Rata-rata fleet (`Radiasi GHI`, `Suhu Area`, `Kelembaban RH`, `Insolasi Harian / PSH`) + daftar status cuaca tiap wilayah lengkap dengan jam lokal (`WIT` / `WITA`) dan klasifikasi cuaca (`Cerah Terik`, `Cerah Berawan`, `Berawan`, `Gelap/Malam`, `Offline`).
4. **Battery Health (BESS 7 Wilayah)**: Kapasitas total BESS (`2,662.4 kWh`), rata-rata SOC, rata-rata SOH (Health), suhu rata-rata & maksimum, serta status kesehatan baterai tiap wilayah (`SEHAT`, `PERHATIAN`, `ALARM`, `OFFLINE`).
5. **Performance & Status Operasional PLTS (Matriks 7 Wilayah)**: Ringkasan `PR Fleet (%)`, `Specific Yield (kWh/kWp)`, total Inverter online (`X/26`), Kontaktor beban ON (`X/7`), dan tabel status operasional 7 lokasi (klik baris mana saja untuk membuka panel detail perangkat).

### Tab 2: `🗺 Peta & Detail Area`
1. **Peta Interaktif Leaflet (Gratis Tanpa API Key)**:
   * Mendukung mode **`🗺 Peta` (OpenStreetMap)** dan **`🛰 Satelit` (Esri World Imagery)**.
   * Tombol fokus cepat: **`Semua (W3 & W5)`**, **`Klaster W3 • Maluku (4)`**, dan **`Klaster W5 • Flores/NTT (3)`**.
   * Pin berkedip (*pulsing marker*) sesuai status kesehatan situs.
2. **Grid Kartu 7 Area**: Dilengkapi filter Klaster (`Semua / W3 / W5`), filter Status (`Online / Offline / Alert`), dan kolom pencarian nama desa.
3. **Slide-Over Detail Perangkat**: Menampilkan telemetri lengkap per area — Ringkasan Daya, Stasiun Cuaca & Insolasi, Tabel Inverter Deye, Tabel Baterai BESS, Power Meter PM2230 (LVMDP), Status PLC M241, dan daftar Alarm Aktif.

---

## 5. Penjelasan 4 Status Operasional PLTS

| Status | Warna | Kriteria Teknis |
|---|---|---|
| **`ONLINE`** | 🟢 Hijau | Paket telemetri aktif (≤ 35 detik), 0 Fault, 0 Warning, dan rata-rata SOC Baterai ≥ 20%. |
| **`PERINGATAN`** | 🟡 Kuning | Situs online, namun terdapat *Warning* Inverter (`W01–W32`) **atau** rata-rata **SOC Baterai < 20%**. |
| **`FAULT`** | 🔴 Merah | Situs online, namun terdapat *Critical Fault* Inverter (`F01–F64`). |
| **`OFFLINE`** | ⚫ Abu-abu | Tidak ada paket telemetri > 35 detik atau PC lokal mengirim pesan putus koneksi (LWT). |

---

## 6. Konfigurasi Koneksi PC Lokal 7 Area (`APP_PLTS/config.json`)

Pada setiap PC lokal di 7 wilayah, pastikan blok `"mqtt"` pada `config.json` (dan `_internal/config.json` jika pakai paket kompilasi) mengarah ke **`arcaenergi.id`** dengan `clientId` dan `topicTelemetry` unik sesuai wilayah masing-masing:

```json
"mqtt": {
  "enabled": true,
  "brokerHost": "arcaenergi.id",
  "port": 8883,
  "useTls": true,
  "clientId": "ssc-edge-area-01",
  "username": "edge_w3_labobar",
  "password": "••••••••••••",
  "topicTelemetry": "ssc/w3/labobar/telemetry",
  "topicStatus": "ssc/w3/labobar/status",
  "topicControl": "ssc/w3/labobar/control",
  "publishIntervalSec": 3
}
```
> **Penting**: Pastikan `clientId` berbeda di setiap lokasi (`ssc-edge-area-01` s/d `ssc-edge-area-07`) agar tidak terjadi bentrok sesi di broker MQTT.

---

## 7. Panduan Operasional, Maintenance & Backup VPS Ubuntu 22

### Login SSH (Menggunakan SSH Key dari Laptop)
```powershell
ssh -i "$env:USERPROFILE\.ssh\id_ed25519_ssc_vps" root@202.10.36.201
```

### Perintah Administrasi Rutin di VPS
```bash
# Cek status seluruh layanan utama
sudo systemctl status ssc-central-rms mosquitto nginx

# Restart layanan server pusat setelah update file
sudo systemctl restart ssc-central-rms

# Lihat log live server pusat
sudo journalctl -u ssc-central-rms -f

# Cek status & uji perpanjangan otomatis SSL Let's Encrypt
sudo certbot renew --dry-run

# Backup database SQLite (histori 7 wilayah)
cp /opt/ssc-central-rms/data/central_rms.db /root/backup_central_rms_$(date +%Y%m%d).db
```

### Checklist Keamanan Produksi (Disarankan)
1. **Ganti Password Root VPS**: Jalankan `passwd` via SSH untuk mengganti password root awal.
2. **Aktifkan Autentikasi Mosquitto**: Sebelum 7 situs beroperasi penuh di publik, buat file password dengan `mosquitto_passwd -c /etc/mosquitto/passwd edge_w3_labobar` (dst. untuk 7 area), lalu ubah `allow_anonymous false` dan tambahkan `password_file /etc/mosquitto/passwd` di `/etc/mosquitto/conf.d/ssc_rms.conf`, kemudian `sudo systemctl restart mosquitto`.

---

## 8. Lokasi Arsip Master & Alat Uji di Laptop

* **Arsip Master Server Cloud**: `c:\Raihan\Project\SSC Panel Surya\01_RMS\05_Central_Cloud_RMS\`
  * `central_server.py`, `areas_registry.json`, `requirements.txt`
  * `public/` (`index.html`, `styles.css`, `app.js`, `assets/`)
  * `deploy_ubuntu22/` (`install_ubuntu22.sh`, `ssc-central-rms.service`, `nginx_ssc_central.conf`)
* **Simulator Uji Lokal Node-RED (Pyranometer Port `5020` & Beban Warga Port `502`)**:
  * `04_Dashboard_Local_Area\SIMULATOR_PYRANO_DAN_BEBAN_NODE_RED.json`
  * `04_Dashboard_Local_Area\JALANKAN_NODE_RED_PYRANO_BEBAN.bat`
  * `04_Dashboard_Local_Area\JALANKAN_DASHBOARD_MODE_UJI_NODE_RED.bat`
