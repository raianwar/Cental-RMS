# DOKUMEN LAPORAN TEKNIS: FITUR DAN FUNGSI CARD DASHBOARD SCADA & RMS PLTS HYBRID
### Sistem Monitoring Terpadu PLTS Hybrid 200 kWp / 400 kWh (Program 7 Wilayah 3T)
**PT. Surya Semesta Cemerlang (SSC) & PT. Tri Mitra Otomasi (TMO)**

---

## 1. PENDAHULUAN & GAMBARAN UMUM SISTEM

Aplikasi **Dashboard SCADA & RMS (Remote Monitoring System)** ini dirancang secara khusus untuk memantau, menganalisis, dan mengendalikan pembangkit listrik tenaga surya mandiri berkapasitas **200 kWp Photovoltaic (PV)** dan **400 kWh Battery Energy Storage System (BESS)** yang diterapkan pada 7 lokasi percontohan wilayah Tertinggal, Terdepan, dan Terluar (3T) di Indonesia:
1. **Desa Labobar** (Maluku Tenggara Barat / Kepulauan Tanimbar)
2. **Desa Nurkat**
3. **Desa Woja**
4. **Desa Romnus**
5. **Desa Lingada**
6. **Desa Langaliwu**
7. **Desa Samparong**

Dashboard ini mengintegrasikan komunikasi multi-protokol industri secara simultan:
- **Modbus RTU via RS-485**: Menghubungkan 4 unit Inverter Hybrid Deye 50 kW dan Sensor Stasiun Cuaca / Pyranometer WP-2S.
- **CAN Bus (Controller Area Network)**: Komunikasi kecepatan tinggi BMS (Battery Management System) ke Inverter.
- **Modbus TCP/IP via Ethernet**: Menghubungkan PLC Schneider Electric Modicon M241 dan Digital Power Meter Schneider PM2230 pada kubikel LVMDP.
- **MQTT over WebSockets / TCP**: Saluran telemetri jarak jauh (*Remote Monitoring*) ke Cloud VPS Server.

```mermaid
flowchart TD
    subgraph Lapangan_Fisik ["1. Perangkat Keras Lapangan (Hardware PLTS)"]
        PV["Array Solar PV 200 kWp"]
        BAT["Rack Baterai LiFePO4 400 kWh"]
        INV["4x Inverter Hybrid Deye 50 kW"]
        PLC["PLC Schneider M241 (10.10.10.4)"]
        PM["Power Meter Schneider PM2230"]
        WTH["Weather Station & Pyranometer WP-2S"]
    end

    subgraph Komunikasi ["2. Lapisan Protokol Komunikasi"]
        RS485["RS-485 / Modbus RTU (COM3 & COM4)"]
        CAN["CAN-Bus BMS Protocol"]
        ETH["Modbus TCP / IP (Port 502)"]
    end

    subgraph Backend_Gateway ["3. SCADA Local Gateway Engine"]
        SRV["SSC_Dashboard Gateway (Python / Compiled EXE)"]
        DB["Local Time-Series Storage (JSON & CSV Logs)"]
    end

    subgraph Antarmuka ["4. Web Dashboard HMI (High-Contrast UI)"]
        T1["Tab 1: Kontrol Operator (Simpel)"]
        T2["Tab 2: Device Monitoring (Teknis)"]
        T3["Tab 3: Trend & Data Log (Audit)"]
        T4["Tab 4: Konfigurasi Area (Manajemen)"]
    end

    PV -->|DC Power| INV
    BAT <-->|CAN Bus| INV
    WTH -->|RS-485 RTU| RS485
    INV -->|RS-485 RTU| RS485
    PM -->|Modbus RTU/TCP| ETH
    PLC -->|Modbus TCP| ETH

    RS485 --> SRV
    ETH --> SRV
    SRV <--> DB
    SRV --> T1
    SRV --> T2
    SRV --> T3
    SRV --> T4
```

---

## 2. BILAH STATUS & NAVIGASI GLOBAL (HEADER BAR)

Bilah atas (*header*) selalu tampil di seluruh halaman dashboard untuk memberikan visibilitas status darurat (*situational awareness*) kepada pengguna setiap saat.

| Elemen Header | Fungsi & Peran Operasional |
| :--- | :--- |
| **Identitas Wilayah Aktif** | Menampilkan nama desa dan kode area aktif (contoh: `Desa Labobar [AREA-01]`). Memudahkan pengenalan lokasi site tanpa tertukar dengan area lain. |
| **Tombol "Setup Wilayah"** | Tombol cepat untuk membuka *Replication Setup Wizard* guna mengubah konfigurasi site secara instan saat migrasi antar-lokasi. |
| **Indikator Cloud VPS Gateway** | Menampilkan status koneksi telemetri jarak jauh ke Cloud VPS via MQTT/WebSockets (`Online (Terkirim 100%)` atau `Offline (Disimpan di Lokal)`). |
| **Indikator Proteksi & Alarm** | Menampilkan peringatan dini jika ada trip kontaktor, emergency stop, atau kegagalan isolasi sistem (`Proteksi Normal (0 Alarm)` / `Warning Trip`). |
| **Profil Pengguna & Role RBAC** | Menampilkan nama dan hak akses pengguna yang sedang aktif (contoh: `raihan [LEAD ENGINEER]`) beserta tombol *Keluar* (*Logout*). |
| **Jam & Tanggal Presisi** | Waktu real-time bersinkronisasi lokal (WIB / WITA / WIT) yang menjadi acuan timestamp seluruh pencatatan data log. |
| **Tema Dark / Light Mode** | Pengalih kontras tampilan (gelap/terang) untuk memudahkan pembacaan di bawah sinar matahari siang atau saat malam hari. |
| **Logo Kolaborasi Proyek** | Logo resmi PT Surya Semesta Cemerlang (SSC) dan PT Tri Mitra Otomasi (TMO) sebagai jaminan legalitas dan integritas sistem. |

---

## 3. TAB 1: KONTROL OPERATOR (SIMPEL)
*Didesain khusus untuk operator lokal pemula di desa 3T dengan tata letak ramah awam, kontras tinggi, dan bebas dari kebingungan istilah teknis.*

```mermaid
flowchart LR
    subgraph Tab_Operator ["Tata Letak Tab 1: Kontrol Operator"]
        direction TB
        C1["Card 1: Flow Graph + Weather Inline\n(Visual Alur Energi & Cuaca Lapangan)"]
        C2["Card 2: Neraca Energi Harian\n(Analisa Surplus / Defisit Produksi vs Beban)"]
        C3["Card 3: Weather History\n(Korelasi Radiasi Sinar Surya & Suhu)"]
        subgraph Baris_Bawah ["Baris Kontrol Cepat Lapangan"]
            C4["Card 4: Sakelar Beban Warga\n(Kontrol Kontaktor PLC)"]
            C5["Card 5: Produksi Tenaga Surya\n(Daya kW & Energi Hari Ini)"]
            C6["Card 6: Kondisi Baterai BESS\n(Kapasitas SOC & kWh Baterai)"]
        end
        C1 --> C2 --> C3 --> Baris_Bawah
    end
```

### Card 1: Flow Graph (Power Flow Mimic Visualizer & Weather Inline)
* **Fungsi Utama**:
  Memvisualisasikan alur daya listrik secara real-time antar komponen sistem melalui diagram mimik SVG interaktif yang dilengkapi partikel aliran arus dinamis.
* **Integrasi Parameter Cuaca Inline (Numpang di Atas Diagram, Tanpa Border)**:
  Parameter cuaca lapangan dari Pyranometer disematkan langsung di dalam kanvas diagram agar operator dapat melihat hubungan cuaca dan aliran daya dalam satu bidang pandang:
  1. ☀️ **Radiasi Matahari (GHI)**: Intensitas radiasi sinar matahari sesaat dalam satuan $\text{W/m}^2$.
  2. ⏱️☀️ **Insolasi Harian (Peak Sun Hours / PSH)**: Akumulasi energi radiasi matahari harian yang diterima modul surya ($\text{kWh/m}^2$).
  3. 🌡️ **Suhu Area**: Suhu ambien udara lingkungan di sekitar stasiun PLTS dalam satuan $^\circ\text{C}$.
  4. 💧 **Kelembaban Relatif**: Persentase kelembaban udara sekitar ($\%\text{RH}$).
  5. 💨 **Kecepatan & Arah Angin**: Kecepatan hembusan angin ($\text{m/s}$) dan arah mata angin ($\text{N, NE, E, SE, S, SW, W, NW}$).
* **5 Simpul Energi Utama**:
  - **Panel Surya (PV)**: Menampilkan daya aktif yang sedang dihasilkan array fotovoltaik (kW) dan status pencahayaan (Terik / Mendung / Malam Standby).
  - **Baterai BESS**: Menampilkan arah arus apakah baterai sedang diisi (*charging*), dikosongkan (*discharging*), atau terputus (*offline*).
  - **Inverter Hybrid (Pusat Konversi)**: Titik temu alur daya DC dari panel dan baterai yang diubah menjadi AC 3-fasa.
  - **Stasiun Grid (PLN)**: Indikator ketersediaan jaringan PLN eksternal sebagai back-up.
  - **Beban Pemukiman Warga**: Konsumsi daya listrik aktual yang dialirkan ke perumahan warga desa.
* **Status Pill Alur**: Indikator pita warna di kanan atas diagram yang merangkum kesehatan alur daya (misal: `⚠️ BATERAI BESS TERPUTUS / OFFLINE • PERIKSA KONEKSI INVERTER`).

---

### Card 2: Neraca Energi Harian (Surplus / Defisit PV vs Beban Warga)
* **Fungsi Utama**:
  Menyajikan evaluasi kuantitatif per hari mengenai apakah produksi energi surya cukup untuk memenuhi kebutuhan konsumsi warga dan mengisi baterai hingga malam hari.
* **4 Parameter Kunci**:
  1. **Pasok PV Hari Ini**: Akumulasi produksi energi dari seluruh modul surya hari ini ($\text{kWh}$).
  2. **Beban Warga Hari Ini**: Akumulasi konsumsi energi listrik yang diserap perumahan warga hari ini ($\text{kWh}$).
  3. **Neraca Hari Ini (Netto)**: Selisih matematis:
     $$\text{Neraca Netto} = \text{Energi PV} - \text{Energi Beban}$$
     - Nilai Positif (+): **Surplus Energi** (Kelebihan daya dipakai mengisi cadangan BESS).
     - Nilai Negatif (-): **Defisit Energi** (Daya surya kurang, energi disuplai dari cadangan BESS/Grid).
  4. **Statistik 30 Hari Terakhir**: Rekapitulasi jumlah hari surplus versus defisit (misal: `2 Surplus / 0 Defisit`).
* **Fitur Interaktif**:
  - **Diagram Batang Histogram**: Bar Hijau untuk hari Surplus dan Bar Merah untuk hari Defisit.
  - **Filter Waktu Cepat**: Pilihan tombol 30 Hari Terakhir, 14 Hari, 7 Hari, atau Rentang Kustom.
  - **Ekspor Data**: Tombol "Unduh CSV" dan "Tarik & Export Log".

---

### Card 3: Weather History (Korelasi Cuaca & Radiasi Matahari)
* **Fungsi Utama**:
  Membuktikan secara ilmiah hubungan antara faktor cuaca lingkungan (radiasi surya dan suhu) terhadap fluktuasi produksi energi harian PLTS.
* **4 Parameter Ringkasan**:
  1. **Radiasi Puncak (GHI)**: Intensitas radiasi matahari tertinggi yang tercatat pada hari tersebut ($\text{W/m}^2$) dan nilai rata-rata harian.
  2. **Suhu Modul PV (Rata-rata)**: Suhu fisik permukaan panel surya ($^\circ\text{C}$) yang mempengaruhi *temperature coefficient* panel surya.
  3. **Suhu Ambien Lingkungan**: Suhu udara luar stasiun ($^\circ\text{C}$) beserta kelembaban udara ($\%\text{RH}$).
  4. **Korelasi Cuaca & Neraca**: Analisis otomatis kondisi hari itu (misal: `⛅ Cerah Berawan`).
* **Grafik Tren Dual-Axis**:
  Memadukan kurva radiasi matahari ($\text{W/m}^2$ pada sumbu Y kiri) dengan kurva suhu ($^\circ\text{C}$ pada sumbu Y kanan) dalam rentang waktu yang sinkron dengan grafik neraca energi.
* **Kotak Panduan Evaluasi Operator**:
  Catatan operasional otomatis yang memberi saran praktis kepada operator saat terjadi cuaca mendung/hujan berhari-hari.

---

### Card 4: Sakelar Beban Warga (Kontrol Distribusi Pemukiman)
* **Fungsi Utama**:
  Pusat kendali penyaluran listrik tegangan rendah 380V ke jaringan pemukiman desa melalui kontaktor magnetik yang digerakkan oleh PLC Schneider M241.
* **Parameter yang Ditampilkan**:
  - **Status Koneksi PLC**: Menampilkan status komunikasi Modbus TCP ke PLC (`PLC Online` / `PLC Offline`).
  - **Daya Beban Terpakai**: Daya sesaat yang sedang diserap warga ($\text{kW}$).
  - **Tegangan Jaringan**: Rata-rata tegangan fasa distribusi ($\text{V}$).
  - **Arus Beban Rerata**: Arus listrik yang mengalir ke perumahan ($\text{A}$).
* **Tombol Aksi Cepat**:
  - Tombol **"BUKA WEBVISU PLC"**: Membuka visualisasi web bawaan PLC Schneider Electric M241 untuk intervensi manual darurat.

---

### Card 5: Produksi Tenaga Surya (Solar PV)
* **Fungsi Utama**:
  Ringkasan instan produksi fotovoltaik 200 kWp saat ini.
* **Parameter yang Ditampilkan**:
  - **Daya Listrik Aktual**: Total daya aktif PV saat ini ($\text{kW}$) dengan angka besar dan jelas.
  - **Energi Total Hari Ini**: Akumulasi energi harian ($\text{kWh}$).
  - **Intensitas Radiasi Sinar Matahari**: Nilai radiasi sesaat ($\text{W/m}^2$) dan indikator teks (Terik / Redup / Malam Standby).
  - **Status Unit Inverter (1-4)**: Status individual 4 unit inverter Deye (Online / Offline).

---

### Card 6: Kondisi Baterai Penyimpan (BESS)
* **Fungsi Utama**:
  Pemantauan kapasitas dan keamanan bank baterai Lithium Iron Phosphate (LiFePO4) total 409.6 kWh.
* **Parameter yang Ditampilkan**:
  - **State of Charge (SOC %)**: Persentase sisa daya baterai (0.0% s/d 100.0%) dengan kode warna kontras tinggi.
  - **Status Operasional Baterai**: Menampilkan status apakah baterai sedang *Standby*, *Mengisi (Charging)*, atau *Mengosongkan (Discharging)*.
  - **Kecepatan Aliran Baterai**: Laju pengisian atau pengosongan dalam satuan $\text{kW}$.
  - **Kapasitas Tersedia**: Rasio energi tersisa terhadap kapasitas total ($\text{kWh} / 409.6\text{ kWh}$).
  - **Tegangan Baterai**: Tegangan total bus DC Baterai ($\text{Volt DC}$).
  - **Suhu Baterai**: Suhu sel baterai ($^\circ\text{C}$) untuk pencegahan *thermal runaway*.

---

## 4. TAB 2: DEVICE MONITORING (DIAGNOSTIK HARDWARE TEKNIS)
*Didesain untuk teknisi dan engineer kelistrikan yang membutuhkan diagnosa mendalam per subsistem perangkat keras SCADA.*

```mermaid
flowchart TD
    subgraph Tab_Device_Monitoring ["Sub-Komponen Tab 2: Device Monitoring"]
        INV_SEC["1. Seksi Inverter Hybrid Deye (4 Unit Paralel 50 kW)"]
        BAT_SEC["2. Seksi Baterai BESS (4 Bank Rack 100 kWh)"]
        LVMDP_SEC["3. Seksi LVMDP (Power Meter Schneider PM2230)"]
        PLC_SEC["4. Seksi Kontrol Logika PLC Schneider M241"]
        WTH_SEC["5. Seksi Sensor Stasiun Cuaca (Weather Station)"]
    end
```

### 1. Seksi Inverter Hybrid Deye (4 Unit Paralel 50 kW)
* **Fungsi**: Memantau kinerja individual dari Inverter 1, 2, 3, dan 4 yang beroperasi secara modular paralel.
* **Rincian Data Setiap Inverter**:
  - **Header Inverter**: Status Online/Offline, Daya Real-time ($\text{kW}$), dan Energi Harian ($\text{kWh}$).
  - **Tabel 4 String PV (PV1 s/d PV4)**: Tegangan DC ($\text{V}$), Arus DC ($\text{A}$), dan Daya DC ($\text{kW}$) untuk masing-masing jalur Maximum Power Point Tracking (MPPT).
  - **Jalur Listrik AC 3-Fasa**: Tegangan fasa $L_1, L_2, L_3$ ($\text{V}$), Arus fasa ($\text{A}$), dan Frekuensi jaringan ($\text{Hz}$).
  - **Saluran Beban LVMDP & Energi Grid Input**: Energi kumulatif yang dikeluarkan ke beban dan energi yang ditarik dari grid ($\text{kWh}$).
  - **Suhu Heatsink IGBT**: Suhu modul semikonduktor daya ($^\circ\text{C}$) untuk mencegah kerusakan akibat *overheating*.
  - **Total Produksi Seumur Hidup**: Akumulasi energi total sepanjang masa pakai inverter ($\text{MWh}$).

---

### 2. Seksi Baterai BESS (4 Bank Rack 100 kWh / 200 Ah)
* **Fungsi**: Memantau telemetri Battery Management System (BMS) pada 4 unit rak baterai LiFePO4.
* **Rincian Data Setiap Rak Baterai**:
  - **State of Charge (SOC %)**: Persentase kapasitas baterai individual per rak.
  - **Arus Baterai (A)**: Arus netto DC pengisian (+) atau pengosongan (-).
  - **Tegangan Bus DC & Daya Netto**: Tegangan terminal ($\text{V}$) dan daya sesaat ($\text{kW}$).
  - **Suhu Baterai**: Sensor suhu internal modul sel ($^\circ\text{C}$).
  - **Kapasitas Nominal**: Kapasitas desain ($200\text{ Ah} / 102.4\text{ kWh}$ per rak).
  - **Status Koneksi CAN Bus**: Status komunikasi digital port CAN dari BMS rak menuju master port Inverter.

---

### 3. Seksi LVMDP (Low Voltage Main Distribution Panel)
* **Fungsi**: Memantau kualitas daya dan konsumsi listrik utama desa melalui Digital Power Meter Schneider PM2230 yang terpasang pada panel distribusi utama.
* **Parameter Pengukuran 3-Fasa Lengkap**:
  - **Daya Total**: Daya Aktif ($\text{kW}$), Daya Reaktif ($\text{kVAR}$), Daya Semu ($\text{kVA}$).
  - **Kualitas Daya**: Faktor Daya ($\text{Power Factor} / \cos\phi$) dan Frekuensi Jaringan ($\text{Hz}$).
  - **Tegangan Fasa ke Netral ($L-N$)**: $V_1, V_2, V_3$ ($\text{Volt}$).
  - **Tegangan Fasa ke Fasa ($L-L$)**: $V_{12}, V_{23}, V_{31}$ ($\text{Volt}$).
  - **Arus Listrik 3-Fasa**: $I_1, I_2, I_3$ ($\text{Ampere}$) serta Arus Kawat Netral $I_N$ ($\text{Ampere}$).

---

### 4. Seksi Status Kontrol PLC Schneider M241
* **Fungsi**: Mengawasi status otomasi proteksi, interlock logika, dan pembatas kuota energi desa.
* **Fitur Utama**:
  - **Status Kontaktor Distribusi Utama ($Q0.0$)**: Menampilkan apakah suplai listrik desa sedang aktif atau diputus oleh sistem proteksi.
  - **Status Komunikasi Modbus TCP**: Memvalidasi koneksi ethernet ke IP `10.10.10.4:502`.
  - **Tombol "BUKA WEBVISU PLC"**: Tautan langsung ke antarmuka SCADA WebVisu PLC bawaan Schneider Electric.
  - **Tombol "RESET TRIP (%MW12)"**: Perintah digital satu klik untuk mereset status trip kontaktor setelah penyebab gangguan selesai diatasi.
  - **Emergency Stop & Scan Time**: Indikator tombol darurat fisik dan durasi siklus eksekusi program PLC dalam milidetik.
  - **Pengendalian Kuota Energi Harian**: Status pembatasan konsumsi harian desa untuk mencegah baterai habis sebelum pagi hari.

---

### 5. Seksi Weather Station (Stasiun Cuaca & Pyranometer WP-2S)
* **Fungsi**: Memverifikasi operasional sensor meteorologi lingkungan luar lapangan.
* **Card Parameter Utama (5 Metrik Indikator)**:
  1. **Radiasi Matahari (GHI)**: Intensitas radiasi global ($\text{W/m}^2$).
  2. **Insolasi Harian (Peak Sun Hours / PSH)**: Akumulasi energi radiasi matahari harian yang diterima permukaan ($\text{kWh/m}^2$ atau setara jam matahari puncak).
  3. **Suhu Ambien / Modul**: Suhu udara sekitar stasiun dan suhu permukaan modul PV ($^\circ\text{C}$).
  4. **Kelembaban Relatif**: Kelembaban udara luar ($\%\text{RH}$).
  5. **Kecepatan & Arah Angin**: Kecepatan hembusan ($\text{m/s}$) dan arah kompas mata angin.
* **Tabel Status Telemetri Sensor**:
  Menyajikan rincian konfigurasi Modbus RS-485 tiap instrumen cuaca:
  - Kode Parameter (contoh: `PYR-IRR-01`, `TEMP-AMB-01`)
  - Model Perangkat Keras (Weather Station WP-2S, PT100 RTD Industrial Probe)
  - Alamat Register & Skala Pembagian Data Modbus
  - Jalur Port Komunikasi Serial (USB-to-RS485 COM3, 9600 bps)
  - Nilai Live Telemetri dan Status Koneksi Sensor (Online / Standby).

---

## 5. TAB 3: TREND & DATA LOG (ANALISIS HISTORIS & AUDIT ENERGI)
*Disediakan untuk evaluasi performa jangka panjang, pelaporan berkala ke PLN / Kementerian ESDM, dan audit teknis.*

```mermaid
flowchart TD
    subgraph Tab_Data_Log ["Komponen Tab 3: Trend & Data Log"]
        TRD["1. Card Trend Telemetri\n(Visualisasi Grafik Multi-Variabel Real-Time)"]
        LOG["2. Card Data Log Telemetri\n(Tabel Data Historis + Ekspor CSV / PDF)"]
        ENG["3. Card Hardware Logging\n(Daemon Engine Penyimpanan Otomatis di Backend)"]
    end
```

### 1. Card Trend Telemetri (Grafik Multi-Sensor Interaktif)
* **Fungsi**:
  Memetakan dinamika parameter utama sistem dalam grafik runtun waktu (*time-series*) multi-sumbu yang responsif.
* **Variabel yang Diplot**:
  - 🟡 **Radiasi Matahari** ($\text{W/m}^2$ - Garis Kuning Emas)
  - 🟢 **Daya PV Inverter** ($\text{kW}$ - Garis Hijau Neon)
  - 🔵 **Daya Beban Warga** ($\text{kW}$ - Garis Biru Laut)
  - 🟣 **Baterai SOC** ($\%$ - Garis Ungu, Sumbu Kanan)
* **Kontrol Pengguna**:
  - **Pilihan Frekuensi Logging**: 5 Detik (analisa transien cepat), 1 Menit (pemantauan standar), atau 10 Menit (tren jangka panjang).
  - **Pemilih Rentang Waktu**: Form tanggal dan jam (Dari - Sampai) dilengkapi tombol *"Tarik Data"*.

---

### 2. Card Data Log Telemetri (Tabel Data Terperinci)
* **Fungsi**:
  Menyajikan rekaman mentah numerik per baris stempel waktu untuk kebutuhan audit forensik dan rekayasa data.
* **Kolom-Kolom Tabel Telemetri**:
  1. **Waktu**: Timestamp pencatatan data.
  2. **Iradiasi**: Radiasi surya ($\text{W/m}^2$).
  3. **PV String**: Rata-rata tegangan dan arus string PV ($\text{V} / \text{A}$).
  4. **Inverter**: Daya aktif gabungan inverter ($\text{kW}$).
  5. **Baterai**: Tegangan bus dan arus netto baterai ($\text{V} / \text{A}$).
  6. **Suhu Baterai**: Suhu rata-rata sel ($^\circ\text{C}$).
  7. **Beban**: Daya aktif yang disalurkan ke warga ($\text{kW}$).
  8. **Beban Kumulatif**: Akumulasi pemakaian energi warga ($\text{kWh}$).
  9. **SOC**: Status persentase kapasitas baterai ($\%$).
  10. **Energi PV**: Akumulasi energi surya yang diproduksi ($\text{kWh}$).
  11. **Performance Ratio (PR %)**: Efisiensi riil pembangkit terhadap kapasitas nominalnya.
* **Fitur Ekspor**:
  - **Unduh CSV (Excel)**: File berformat spreadsheet untuk pengolahan lebih lanjut di Microsoft Excel.
  - **Unduh PDF**: Format dokumen cetak untuk lampiran laporan resmi.

---

### 3. Card Hardware Logging (Daemon Engine Perekaman Mandiri)
* **Fungsi**:
  Memantau mesin perekaman lokal (*background worker thread*) yang berjalan di server Python/Executable secara independen tanpa bergantung pada browser klien.
* **Fitur Utama**:
  - **Indikator Status Aktif**: Menampilkan detak jantung perekam data (contoh: `Perekaman Aktif (Setiap 1 Menit • Terakhir: 14:38:04)`).
  - **4 Kanal Hardware Terverifikasi**: Menandai kepastian bahwa Inverter 1-4, Pyranometer WP-2S, Power Meter PM2230, dan PLC Schneider M241 aktif direkam ke database lokal.
  - **Filter Unduh Cepat**: Tombol *Hari Ini*, *1 Jam Terakhir*, *6 Jam Terakhir*, atau *Semua Data*.
  - **Ekspor Mandiri**: Tombol "Unduh CSV Sesuai Rentang" dan "Unduh Full (Semua)".

---

## 6. TAB 4: KONFIGURASI AREA (MANAJEMEN SISTEM & REPLIKASI WILAYAH)
*Pusat manajemen dan administrasi dashboard untuk replikasi 7 wilayah 3T, pengaturan jaringan hardware, dan keamanan sistem.*

```mermaid
flowchart TD
    subgraph Tab_Konfigurasi ["Seksi Utama Tab 4: Konfigurasi Area"]
        WIZ["Banner: Wizard Setup & Replikasi Wilayah 3T"]
        C1["Card 1: Profil & Identitas Site Area"]
        C2["Card 2: Sinkronisasi Cloud VPS & MQTT"]
        C3["Card 3: Konfigurasi Device (RS-485 / Modbus TCP)"]
        C4["Card 4: Manajemen Hak Akses RBAC"]
        C5["Card 5: Live Config JSON & Aksi Penerapan"]
    end
```

### Banner Atas: Wizard Setup & Replikasi Wilayah 3T
* **Fungsi Utama**:
  Fitur otomatisasi unggulan yang memungkinkan teknisi mengkonfigurasi ulang seluruh dashboard hanya dengan memilih salah satu dari 7 Wilayah 3T melalui asisten pemandu instalasi (*Wizard Setup*).
* **Otomasi yang Dijalankan**:
  Saat salah satu desa dipilih (misal: *Desa Nurkat* atau *Desa Labobar*), sistem secara otomatis memperbarui nama site, batas kuota energi desa, koordinat GPS, IP converter, dan topik MQTT tanpa perlu mengetik manual satu pun kode.

---

### Card 1: Profil & Identitas Site Area
* **Fungsi**:
  Menyimpan metadata dasar lokasi stasiun PLTS yang sedang dipantau:
  - **ID Area**: Kode unik wilayah (contoh: `area-01`).
  - **Nama Site / Wilayah**: Nama resmi desa lokasi PLTS (contoh: `Desa Labobar`).
  - **Kapasitas Terpasang**: Kapasitas desain PV dan Baterai (contoh: `200 kWp / 400 kWh`).
  - **Deskripsi Wilayah / Sub-Rayon**: Unit layanan PLN terkait.
  - **Koordinat Geografis (Latitude & Longitude)**: Titik koordinat GPS untuk keperluan pemetaan GIS nasional.

---

### Card 2: Sinkronisasi Cloud VPS & MQTT
* **Fungsi**:
  Mengatur parameter transmisi data IoT Gateway jarak jauh dari stasiun lokal ke Cloud VPS monitoring terpusat di Jakarta / Kantor Pusat.
* **Parameter Pengaturan**:
  - **Broker Host MQTT**: Alamat IP publik atau domain VPS Cloud SCADA.
  - **Port & Protokol**: Port komunikasi (WebSockets `8083` atau TCP murni `1883`).
  - **Topik Dasar MQTT (Base Topic)**: Namespace unik topik MQTT per wilayah (contoh: `ssc/plts-edge/area-01`).
  - **Kredensial Keamanan**: Username dan Password terenkripsi untuk otentikasi aman ke broker MQTT.

---

### Card 3: Konfigurasi Device (Parameter Komunikasi Hardware)
* **Fungsi**:
  Manajemen komprehensif seluruh antarmuka fisik perangkat keras lapangan yang terhubung ke PC SCADA:
  1. **Inverter PLTS Hybrid**: Pengaturan COM Port RS-485 (`COM4`), Baudrate (`9600`), Slave ID (`1 s/d 4`), dan model inverter.
  2. **Sistem Baterai & BMS**: Konfigurasi antarmuka CAN Bus, nomor ID rack baterai, dan pemetaan ke unit inverter master.
  3. **PLC Schneider M241 & PM2230**: Pengaturan alamat IP Ethernet (`10.10.10.4`), Port (`502`), Unit ID Modbus TCP, serta alamat register koil status kontaktor dan reset alarm.
  4. **Pyranometer & Weather Station**: Pengaturan COM Port USB-to-RS485 (`COM3`), Baudrate (`9600`), Slave ID (`1`), dan peta register holding sensor cuaca.

---

### Card 4: Manajemen Hak Akses RBAC (Role-Based Access Control)
* **Fungsi**:
  Mencegah kesalahan operasi dengan membagi hak akses ke dalam 3 tingkatan peran (*role*):
  1. **Operator Lapangan (Warga Lokal)**:
     - Hak akses terbatas: Hanya dapat memantau Tab Kontrol Operator (baca status alur daya dan kondisi cuaca).
     - Tombol sakelar, pengaturan konfigurasi, dan ekspor data dikunci (*disabled*).
  2. **Supervisor Site**:
     - Hak akses menengah: Memantau seluruh tab, mengontrol sakelar beban warga jika terjadi kondisi darurat, serta mengunduh laporan berkala CSV/PDF.
  3. **Lead Engineer (Super Admin)**:
     - Hak akses penuh: Memiliki izin mengedit konfigurasi register, mengubah IP perangkat, mereset trip proteksi PLC, dan membuat akun pengguna baru.
* **Daftar Akun Pengguna Terdaftar**:
  Tabel manajemen pengguna yang menampilkan akun-akun resmi lokal (misal: `operator`, `supervisor`, `engineer`, `superadmin`, `raihan`).

---

### Card 5: Live Config JSON & Aksi Penerapan
* **Fungsi**:
  Menyediakan editor teks interaktif untuk melihat dan menyunting berkas konfigurasi sistem secara langsung (`config.json`).
* **Fitur Tombol Aksi**:
  - **"Simpan & Terapkan Konfigurasi"**: Menerapkan perubahan seketika (*hot-reload*) ke memori gateway tanpa perlu mematikan aplikasi SCADA.
  - **"Uji Koneksi (Test PING / Ping Device)"**: Menguji keterjangkauan jaringan IP hardware (Inverter Deye `10.10.10.6` dan PLC M241 `10.10.10.4`) langsung dari browser untuk verifikasi kabel LAN.
  - **"Unduh Backup JSON"**: Mengunduh cadangan konfigurasi untuk arsip teknis.
  - **"Muat Default Konfigurasi"**: Mereset konfigurasi kembali ke pengaturan standar pabrikan jika terjadi kesalahan konfigurasi.

---

## 7. RINGKASAN SPESIFIKASI TEKNIS & INTEGRASI HARDWARE

Berikut adalah tabel rekapitulasi spesifikasi teknis dan integrasi perangkat keras yang didukung penuh oleh dashboard:

| Perangkat Keras | Tipe / Model | Jalur Komunikasi | Parameter Utama yang Dimonitor / Dikontrol |
| :--- | :--- | :--- | :--- |
| **Inverter Hybrid (4x)** | Deye SUN-50K-SG01HP3-EU-BM4 | RS-485 (Modbus RTU) via COM4 | Daya PV 4 String, Daya AC 3-Fasa, Suhu IGBT, Status Grid, Daya Baterai |
| **Bank Baterai (4x)** | High-Voltage LiFePO4 (Rack 100 kWh) | CAN Bus ke Inverter | SOC (%), Tegangan Bus DC, Arus Baterai (A), Suhu Sel ($^\circ\text{C}$), SOH |
| **PLC Controller** | Schneider Electric Modicon M241 | Ethernet (Modbus TCP) `10.10.10.4:502` | Status Kontaktor Beban ($Q0.0$), Reset Alarm Trip (%MW12), Kuota Beban |
| **Digital Power Meter** | Schneider Electric EasyLogic PM2230 | Modbus RTU / Modbus TCP Gateway | $V_{L-N}, V_{L-L}, I_{1-3}, I_N$, Daya Aktif (kW), Reaktif (kVAR), Semu (kVA), PF, Hz |
| **Weather Station** | Pyranometer WP-2S + PT100 Sensor | USB-to-RS485 (Modbus RTU) COM3 | Radiasi Surya ($\text{W/m}^2$), Suhu Udara & Modul ($^\circ\text{C}$), Kelembaban, Angin |
| **Local Gateway PC** | Industrial Fanless PC / Mini PC | OS Windows 10/11 Standalone EXE | Local Database Engine, HTTP Web Server (:8080), Offline Time-Series Log |

---

## 8. PETUNJUK PENYUSUNAN LAPORAN (UNTUK MANAJEMEN / DOSEN PENGUJI)

Saat memasukkan bab ini ke dalam laporan resmi:
1. **Konteks Masalah Wilayah 3T**:
   Jelaskan bahwa sistem SCADA ini bukan sekadar penampil grafik, melainkan instrumen mitigasi terhadap keterbatasan infrastruktur di pulau-pulau terpencil (bisa bekerja 100% *offline* tanpa internet, dengan proteksi anti-inspect F12 dan auto-recovery).
2. **Korelasi Cuaca & Neraca**:
   Tekankan keunggulan integrasi data Pyranometer dan Neraca Energi Harian yang membuktikan secara ilmiah mengapa produksi energi naik/turun sesuai fluktuasi radiasi matahari setempat.
3. **Ergonomi Dua Level Pengguna**:
   Garisbawahi bahwa aplikasi memiliki dua lapis antarmuka: **Tab 1** yang sangat ramah bagi warga desa pemula, serta **Tab 2 & 3** yang menyediakan kedalaman telemetri setara SCADA industri untuk para teknisi ahli.

---
*Dokumen ini disusun secara otomatis dan terverifikasi sesuai kode sumber dan arsitektur aktif sistem SCADA & RMS PLTS Hybrid 200 kWp / 400 kWh.*

