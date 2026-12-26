# Rekapitulasi Data & Pemetaan SCADA 7 Area PLTS (Panel LVMDP)

Dokumen ini memuat data teknis riil kapasitas pembangkit, konfigurasi inverter, dan pemetaan telemetri MQTT untuk seluruh **7 Area Pembangkit PLTS Hybrid** yang terintegrasi ke sistem SCADA HMI Lokal dan Cloud Remote Monitoring System (RMS) Jakarta.

> Sesuai arahan teknis proyek: **Perhitungan daya sistem mengacu langsung pada panel LVMDP** (AC Combiner diabaikan karena merupakan panel sub-agregasi sebelum masuk ke busbar utama LVMDP).

---

## 1. Tabel Master Kapasitas & Spesifikasi Inverter

| No | Area ID | Nama Site / Wilayah | Klaster | Konfigurasi Inverter | Rating per Inverter | Total Daya LVMDP | Topic Telemetri MQTT | Topic Kontrol MQTT |
| :-: | :--- | :--- | :-: | :-: | :-: | :-: | :--- | :--- |
| **1** | `area-01` | **W3 - LABOBAR** | W3 | 4 Inverter | 40 kW | **160 kW** | `ssc/w3/labobar/telemetry` | `ssc/w3/labobar/control` |
| **2** | `area-02` | **W3 - NURKAT** | W3 | 4 Inverter | 40 kW | **160 kW** | `ssc/w3/nurkat/telemetry` | `ssc/w3/nurkat/control` |
| **3** | `area-03` | **W5 - NATAHABE WOJA** | W5 | 3 Inverter | 50 kW | **150 kW** | `ssc/w5/woja/telemetry` | `ssc/w5/woja/control` |
| **4** | `area-04` | **W3 - ROMNUS** | W3 | 3 Inverter | 40 kW | **120 kW** | `ssc/w3/romnus/telemetry` | `ssc/w3/romnus/control` |
| **5** | `area-05` | **W3 - LINGADA** | W3 | 3 Inverter | 40 kW | **120 kW** | `ssc/w3/lingada/telemetry` | `ssc/w3/lingada/control` |
| **6** | `area-06` | **W5 - LANGALIWU** | W5 | 4 Inverter | 35 kW | **140 kW** | `ssc/w5/langaliwu/telemetry` | `ssc/w5/langaliwu/control` |
| **7** | `area-07` | **W5 - SAMPARONG** | W5 | 5 Inverter | 50 kW | **250 kW** | `ssc/w5/samparong/telemetry` | `ssc/w5/samparong/control` |
| | **TOTAL** | **7 Area Pembangkit** | | **26 Inverter** | | **1.100 kW (1,1 MWp)** | | |

---

## 2. Analisis Distribusi Wilayah Geografis

### A. Klaster Wilayah 3 (W3 - Maluku / Kepulauan Tanimbar)
* **Jumlah Site**: 4 Lokasi (Labobar, Nurkat, Romnus, Lingada)
* **Total Kapasitas Klaster**: **560 kW** (50,9% dari total daya proyek)
* **Total Inverter**: 14 Unit (seluruhnya menggunakan tipe 40 kW)

### B. Klaster Wilayah 5 (W5 - NTB & NTT / Kepulauan Flores)
* **Jumlah Site**: 3 Lokasi (Natahabe Woja, Langaliwu, Samparong)
* **Total Kapasitas Klaster**: **540 kW** (49,1% dari total daya proyek)
* **Total Inverter**: 12 Unit (kombinasi tipe 35 kW dan 50 kW)
* **Site Terbesar**: **Samparong** dengan 5 unit × 50 kW = **250 kW**

---

## 3. Fitur Integrasi pada Dashboard Lokal & Cloud

1. **Universal Image Template**:
   * Dashboard lokal berjalan pada satu image Docker standar (`ssc-plts/local-dashboard:latest`) atau web server lokal pada PC All-In-One.
   * Cukup memilih preset area (Area 1 s/d 7) atau me-mount berkas `config.json` lokal di masing-masing lokasi site.
2. **Dynamic Inverter Rendering**:
   * UI secara adaptif menampilkan jumlah kartu inverter sesuai spesifikasi site (3 inverter untuk Woja, Romnus, Lingada; 4 inverter untuk Labobar, Nurkat, Langaliwu; dan 5 inverter untuk Samparong).
   * Progress bar beban dan batas kapasitas dihitung presisi terhadap rating nominal inverter masing-masing (35 kW, 40 kW, atau 50 kW).
3. **Payload Telemetri Terstandar**:
   * PC All-In-One mem-publish data telemetri terenkripsi (TLS MQTTS Port 8883) ke VPS Jakarta dengan skema topik hirarkis berbasis klaster wilayah (`ssc/{klaster}/{site}/telemetry`).

---

## 4. Arsitektur & Topologi Komunikasi Hardware Terkini

Topologi sistem memisahkan jalur komunikasi menjadi 3 kanal independen (Zero Collision):
1. **Bus Inverter Deye (Slave 1..N)**: Terhubung ke **PUSR USR-TCP232-304** (Modbus TCP Gateway di `10.10.10.6:502`).
2. **Bus Sensor Pyranometer WP-2S (Slave 1)**: Terhubung langsung ke **USB to RS-485 Dongle (COM3)** di PC AIO.
3. **Bus Penyimpanan BESS**: Terhubung via **CAN Bus to USB Converter** ke PC AIO.

```mermaid
graph TD
    subgraph INVERTER_BUS ["Jalur Pembangkit Inverter (RS-485 Modbus RTU)"]
        INV1["Inverter Deye #1 (Master)<br/>(Modbus RTU Slave 1)"]
        INV2["Inverter Deye #2..N<br/>(Modbus RTU Slave 2..N)"]
        INV1 ---|RS-485 Daisy Chain| INV2
    end

    subgraph SENSOR_WEATHER ["Jalur Sensor Cuaca (Dedicated RS-485)"]
        PYR["Pyranometer WP-2S<br/>(Modbus RTU Slave 1)"]
    end

    subgraph BESS_BATTERY ["Penyimpanan Energi (BESS)"]
        BMS["BMS Rack Baterai 512V 200Ah<br/>(CAN Bus ISO 11898 - 250 kbps)"]
    end

    subgraph CONVERTER_SECTION ["Konverter Sinyal Industri"]
        TCP304["PUSR USR-TCP232-304<br/>(RS485 to Ethernet Modbus TCP Gateway)<br/>IP: 10.10.10.6:502"]
        PYR_USB["Dedicated USB to RS-485 Adapter<br/>(Virtual COM3 - 9600 8N1)"]
        CAN_USB["Isolated CAN Bus to USB Converter<br/>(Galvanic Isolation 2.5 kV)"]
    end

    subgraph NETWORK_HUB ["Sentral Jaringan Panel LVMDP"]
        SWITCH["Industrial Switch Hub (5-Port DIN-Rail)<br/>10/100 Mbps Ethernet"]
        PLC["Schneider Modicon M241 PLC<br/>(Kontaktor Interlock Q0.0 & PM2230)<br/>IP: 10.10.10.4:502"]
        ROUTER["Router VSAT / 4G Uplink<br/>IP: 10.10.10.1"]
    end

    subgraph HOST_SCADA ["Operator Room / HMI Lokal"]
        AIO["PC All-In-One (SCADA Host Node)<br/>• SCADA HMI Web Dashboard (Port 8080)<br/>• Inverter TCP Poller + Pyranometer Serial Poller<br/>IP: 10.10.10.2"]
    end

    subgraph CLOUD_RMS ["Cloud Remote Monitoring System"]
        VPS["Cloud Server VPS Jakarta<br/>(MQTT Broker MQTTS 8883 / Tailscale VPN)"]
    end

    INV2 -->|Kabel Twisted Pair RS-485 A/B| TCP304
    TCP304 -->|Ethernet RJ45 Cat6| SWITCH
    PLC -->|Ethernet RJ45 Cat6| SWITCH
    SWITCH -->|Ethernet RJ45 Cat6| AIO
    SWITCH -->|Ethernet RJ45 Cat6| ROUTER

    PYR -->|Kabel Belden RS-485 A/B| PYR_USB
    PYR_USB -->|Kabel USB 2.0| AIO

    BMS -->|CAN_H / CAN_L (120 Ohm Term.)| CAN_USB
    CAN_USB -->|Kabel USB 2.0| AIO

    ROUTER -->|Internet VSAT Ubiqu| VPS
    AIO -.->|Telemetri MQTT TLS Port 8883| VPS
```

### Keunggulan Teknis Topologi Ini

1. **Perlindungan Terhadap Petir & Ground Loop (*Galvanic Optical & Magnetic Isolation*)**:
   * Sensor Pyranometer berada di atap terbuka dan Inverter memiliki tarikan kabel panjang. Menggunakan **Ethernet RJ45** pada PUSR USR-TCP232-304 memberikan isolasi magnetik built-in 1.5 s.d. 2 kV.
   * Motherboard PC All-In-One 100% aman karena tidak terhubung langsung secara elektrik ke kabel tembaga RS-485 atap.
2. **Eliminasi Masalah Port USB (*Zero Driver Drop / No Port Hopping*)**:
   * Komunikasi RS-485 kini diakses menggunakan **IP Address Statis (Modbus TCP)** melalui LAN Switch. Tidak ada lagi risiko COM port meloncat atau driver terlepas saat PC restart.
3. **Pemisahan Total Bus Baterai & Inverter (*Zero Packet Collision*)**:
   * Bus Inverter (Modbus RTU 9600 bps) dan Bus BMS Baterai (CAN Bus 250 kbps) memiliki kanal fisik masing-masing, melenyapkan tabrakan paket data.
4. **Jarak Fleksibel Antara Panel & Meja Operator**:
   * Kabel LAN Cat6 dapat ditarik hingga 100 meter dari Panel LVMDP ke meja operator PC All-In-One tanpa penurunan kualitas sinyal.

---

## 5. Rencana Alokasi IP Address Lokal (Subnet 192.168.1.0/24)

| No | Perangkat | Alamat IP | Port Layanan | Protokol / Fungsi |
| :-: | :--- | :--- | :-: | :--- |
| **1** | **Router Gateway / VSAT** | `192.168.1.1` | - | Gateway Internet, DHCP Server, Uplink VSAT Ubiqu |
| **2** | **Schneider Modicon M241 PLC** | `192.168.1.10` | `502`, `80` | Modbus TCP (Kontaktor Interlock Q0.0) & WebVisu HMI |
| **3** | **PC All-In-One (SCADA Host)** | `192.168.1.100` | `80`, `8080` | Web HMI Dashboard, Engine Node-RED, Client Tailscale |
| **4** | **PUSR USR-TCP232-304** | `192.168.1.201` | `502` | Serial Device Server (Modbus TCP ke Modbus RTU 9600) |
| **5** | **Port USB (Virtual COM)** | COM3 / COM4 | Baud 250k | Driver Isolated CAN to USB (Data BMS Baterai) |

