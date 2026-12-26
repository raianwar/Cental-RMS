# Panduan RS485 to Modbus TCP Gateway (PUSR TCP232-304)
## SSC PLTS Hybrid - Local Area SCADA & RMS Dashboard

Panduan ini menjelaskan cara menghubungkan daisy-chain 4x Inverter Deye SUN-50K menggunakan converter **RS-485 to Ethernet / Modbus TCP Gateway** (seperti **PUSR USR-TCP232-304**, USR-W610, Moxa NPort, Waveshare, dsb).

---

### Keuntungan Menggunakan Gateway Ethernet (Modbus TCP)
1. **Bebas Masalah USB di WSL & Docker**:
   Tidak perlu lagi repot dengan konfigurasi `usbipd-win`, mapping port COM Windows, atau permission `/dev/ttyUSB0` di Linux/WSL.
2. **Koneksi Jaringan Standar (LAN)**:
   PC Host / WSL / Docker cukup menghubungi alamat IP gateway via kabel LAN atau switch local area (misal: `192.168.1.201:502`).
3. **Jarak Jangkauan Lebih Panjang**:
   Kabel Ethernet bisa ditarik hingga 100 meter dari panel inverter ke ruang kontrol PC tanpa risiko degradasi sinyal USB.

---

### 1. Pengaturan Hardware PUSR TCP232-304

Buka Web Management PUSR TCP232-304 (atau software *USR-TCP232-Set*) melalui browser di PC:

| Parameter | Nilai Rekomendasi | Catatan |
|---|---|---|
| **IP Address Gateway** | `192.168.1.201` (atau sesuai subnet LAN area) | Pastikan satu subnet dengan PC/PLC |
| **Subnet Mask** | `255.255.255.0` | Sesuai jaringan lokal |
| **Gateway IP** | `192.168.1.1` (atau IP router switch) | - |
| **Baud Rate RS-485** | **`9600`** | Default Deye SUN-50K |
| **Data / Parity / Stop** | **`8 - None - 1` (8-N-1)** | Standar Modbus RTU |
| **Work Mode** | **`TCP Server`** | Dashboard akan bertindak sebagai TCP Client |
| **Local Port Number** | **`502`** (atau `8899`) | Port Modbus TCP standar |
| **Modbus Gateway Mode** | Nonaktifkan (Transparent) ATAU Aktifkan (Modbus TCP<->RTU) | Server otomatis mendukung kedua mode |

#### Pengkabelan RS-485 ke Inverter:
- Terminal **A+** PUSR dihubungkan ke Pin **RS-485 A** Inverter 1 (Daisy-chain ke Inv 2, 3, 4).
- Terminal **B-** PUSR dihubungkan ke Pin **RS-485 B** Inverter 1.
- Pastikan resistor terminasi 120 Ω terpasang di ujung kabel inverter terakhir jika jarak kabel > 30 meter.

---

### 2. Cara Mengaktifkan Mode Modbus TCP di Dashboard

Sistem secara cerdas **otomatis beralih** dari mode Serial COM ke mode TCP Gateway jika salah satu opsi berikut dikonfigurasi:

#### Opsi A: Melalui File `.env` (Paling Direkomendasikan)
Buka file `.env` di folder project, tambahkan/sesuaikan baris berikut:
```ini
# Ganti dengan IP dan port gateway Anda di lapangan
INVERTER_GW_HOST=192.168.1.201
INVERTER_GW_PORT=502
INVERTER_GW_PROTO=rtu_over_tcp
INVERTER_GW_TIMEOUT=2.0
```

#### Opsi B: Melalui File `config.json`
Buka `config.json`, di dalam blok `"hardware"`:
```json
"inverterGateway": {
  "enabled": true,
  "model": "PUSR TCP232-304",
  "host": "192.168.1.201",
  "port": 502,
  "protocol": "rtu_over_tcp",
  "timeout": 2.0
}
```

#### Opsi C: Langsung via Environment Terminal (Windows / WSL / Linux)

**PowerShell (Windows):**
```powershell
$env:INVERTER_GW_HOST = "192.168.1.201"
$env:INVERTER_GW_PORT = "502"
python server.py
```

**CMD (Windows):**
```cmd
set INVERTER_GW_HOST=192.168.1.201
set INVERTER_GW_PORT=502
python server.py
```

**WSL / Linux / Bash:**
```bash
export INVERTER_GW_HOST=192.168.1.201
export INVERTER_GW_PORT=502
python3 server.py
```

---

### 3. Pengujian & Diagnostik Mandiri (`test_tcp_gateway.py`)

Kami telah menyediakan tool diagnostik khusus untuk memvalidasi koneksi sebelum menjalankan server utama:

```bash
python test_tcp_gateway.py 192.168.1.201 502
```

Tool ini akan melakukan:
1. **Cek Ping TCP Socket**: Memastikan gateway terjangkau di jaringan LAN dan mengukur latensi (ms).
2. **Auto-Detect Protokol**: Menguji apakah gateway berjalan dalam mode `rtu_over_tcp` (transparan) atau `modbus_tcp` (MBAP header).
3. **Pembacaan Inverter 1 s/d 4**: Menampilkan data daya (W), tegangan baterai (V), SOC (%), dan tegangan grid secara real-time.
