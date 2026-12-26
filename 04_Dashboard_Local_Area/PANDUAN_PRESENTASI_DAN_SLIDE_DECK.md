# PANDUAN PRESENTASI & SLIDE DECK: SCADA & RMS PLTS HYBRID 200 kWp / 400 kWh
### File Presentasi: `PRESENTASI_SCADA_PLTS_HYBRID_200kWp.pptx`
**PT. Surya Semesta Cemerlang (SSC) & PT. Tri Mitra Otomasi (TMO)**

Dokumen presentasi PowerPoint resmi telah berhasil dibuat dan disimpan dalam format Widescreen 16:9 modern:
- **Lokasi File Utama**: [PRESENTASI_SCADA_PLTS_HYBRID_200kWp.pptx](file:///c:/Raihan/Project/SSC%20Panel%20Surya/01_RMS/04_Dashboard_Local_Area/PRESENTASI_SCADA_PLTS_HYBRID_200kWp.pptx)
- **Salinan di Paket Klien**: [APP_PLTS/REFERENSI DAN MANUAL/](file:///c:/Raihan/Project/SSC%20Panel%20Surya/01_RMS/04_Dashboard_Local_Area/APP_PLTS/REFERENSI%20DAN%20MANUAL/PRESENTASI_SCADA_PLTS_HYBRID_200kWp.pptx)
- **Salinan di Arsip Master**: [05_Referensi_dan_Manual/](file:///c:/Raihan/Project/SSC%20Panel%20Surya/05_Referensi_dan_Manual/PRESENTASI_SCADA_PLTS_HYBRID_200kWp.pptx)

---

## DAFTAR SLIDE & NASKAH BICARA (SPEAKER NOTES)

Berikut adalah panduan narasi dan poin-poin penjelasan yang dapat Anda gunakan saat mempresentasikan setiap slide:

---

### SLIDE 1: COVER & JUDUL UTAMA
* **Konten Visual**:
  - Logo PT Surya Semesta Cemerlang (SSC) dan PT Tri Mitra Otomasi (TMO).
  - Judul: **PLTS HYBRID 200 kWp / 400 kWh**
  - Subjudul: Dashboard Kontrol Lapangan, Pemantauan Telemetri Real-Time, & Manajemen Energi untuk 7 Wilayah 3T Indonesia.
  - Tiga Card: Pelaksana Proyek, Daftar 7 Wilayah 3T, dan Spesifikasi Teknis.
* **Naskah Presenter**:
  > *"Selamat pagi/siang Bapak/Ibu Dewan Penguji dan Rekan-rekan sekalian. Pada kesempatan kali ini, saya akan mempresentasikan hasil pengembangan Sistem Monitoring Terpadu (SCADA & RMS) untuk pembangkit listrik tenaga surya hybrid berkapasitas 200 kWp dengan sistem penyimpan baterai 400 kWh. Sistem ini kami kembangkan bersama PT Surya Semesta Cemerlang dan PT Tri Mitra Otomasi khusus untuk menjawab tantangan elektrifikasi di 7 wilayah 3T terpencil di Indonesia."*

---

### SLIDE 2: LATAR BELAKANG & TANTANGAN TEKNIS
* **Konten Visual**:
  - 3 Kartu Komparasi: Isolasi Geografis & Koneksi, Keterbatasan Operator Lokal, dan Standardisasi 7 Wilayah Multi-Site.
* **Naskah Presenter**:
  > *"Membangun sistem SCADA di kepulauan terluar memiliki tantangan yang sangat berbeda dengan di perkotaan. Pertama, koneksi internet satelit sering kali terputus, sehingga SCADA tidak boleh bergantung pada server cloud; aplikasi harus 100% mandiri secara offline. Kedua, operator yang bertugas di desa adalah warga lokal yang awam terhadap istilah teknis elektro yang rumit, sehingga tampilan harus sangat visual dan ramah pengguna. Ketiga, karena proyek ini diimplementasikan di 7 pulau sekaligus (Labobar, Nurkat, Woja, Romnus, Lingada, Langaliwu, dan Samparong), sistem harus memiliki mekanisme replikasi konfigurasi instan tanpa perlu memprogram ulang per lokasi."*

---

### SLIDE 3: ARSITEKTUR SISTEM & TOPOLOGI KOMUNIKASI
* **Konten Visual**:
  - 4 Kotak Hardware Industri: Inverter Hybrid Deye (Modbus RTU RS-485 COM4), Baterai BESS LiFePO4 (CAN-Bus High Speed), Kubikel LVMDP & PLC Schneider M241 (Modbus TCP Ethernet 10.10.10.4:502), dan Stasiun Cuaca Pyranometer WP-2S (Modbus RTU RS-485 COM3).
* **Naskah Presenter**:
  > *"Untuk mewujudkan keandalan tersebut, sistem kami mengintegrasikan 4 protokol industri secara paralel. Empat unit Inverter Deye 50 kW dimonitor melalui RS-485 Modbus RTU pada COM4. Empat rak baterai BESS 100 kWh berkomunikasi melalui bus CAN berkecepatan tinggi ke inverter. Kontrol proteksi kontaktor beban dan meteran listrik kubikel LVMDP dikendalikan oleh PLC Schneider Electric Modicon M241 melalui protokol Modbus TCP ethernet pada IP 10.10.10.4. Terakhir, kondisi cuaca lingkungan diukur oleh sensor Pyranometer WP-2S via RS-485 pada COM3. Seluruh data diolah secara lokal oleh mini-PC industri dan disinkronkan ke Cloud VPS via MQTT saat koneksi tersedia."*

---

### SLIDE 4: TAB 1 - KONTROL OPERATOR: FLOW GRAPH & WEATHER INLINE
* **Konten Visual**:
  - Screenshot tampilan tajam **Flow Graph** dengan indikator **Weather Inline**.
  - Poin fitur: Visualisasi aliran 5 simpul energi (PV, Baterai, Inverter, Grid PLN, Beban Warga) dan integrasi cuaca tanpa border pemisah.
* **Naskah Presenter**:
  > *"Berikut adalah antarmuka utama pada Tab Kontrol Operator. Fitur paling menonjol di sini adalah Flow Graph Mimic. Operator tidak perlu membaca tabel angka yang rumit; mereka cukup melihat diagram animasi partikel untuk mengetahui apakah listrik sedang mengalir dari panel surya ke baterai, dari baterai ke rumah warga, atau disuplai dari grid PLN. Lebih istimewa lagi, kami mengintegrasikan data cuaca luar dari Pyranometer—seperti intensitas radiasi matahari, suhu area, kelembaban, dan kecepatan angin—langsung di dalam kanvas diagram secara menyatu tanpa border pemisah. Hal ini memberi konteks langsung kepada operator mengapa produksi daya sedang naik atau turun saat itu juga."*

---

### SLIDE 5: TAB 1 - NERACA ENERGI HARIAN & KORELASI CUACA
* **Konten Visual**:
  - Screenshot histogram **Neraca Energi Harian**, kurva **Weather History**, dan 3 Card Kontrol Lapangan.
* **Naskah Presenter**:
  > *"Di bawah flow graph, terdapat instrumen analisis kritis yaitu Neraca Energi Harian. Sistem menghitung selisih antara total energi surya yang diproduksi dengan total konsumsi warga setiap hari. Batang hijau menandakan surplus energi—di mana kelebihan daya berhasil disimpan penuh di baterai BESS. Sedangkan batang merah menandakan defisit energi, yang mengindikasikan beban warga lebih besar dari pasokan surya sehingga cadangan baterai terkuras. Grafik Weather History di sebelahnya membuktikan secara korelasi ilmiah bahwa defisit tersebut terjadi karena hari berawan atau mendung tebal (radiasi di bawah 300 W/m²). Di baris bawah, operator memiliki akses cepat ke Sakelar Beban Warga via PLC, ringkasan daya PV, dan persentase kapasitas baterai (SOC %)."*

---

### SLIDE 6: TAB 2 - DEVICE MONITORING: DIAGNOSTIK HARDWARE TEKNIS
* **Konten Visual**:
  - Screenshot Tab 2 Device Monitoring menampilkan telemetri per inverter, rak baterai, LVMDP, dan PLC.
* **Naskah Presenter**:
  > *"Bagi teknisi pemeliharaan dan engineer kelistrikan, Tab 2 Device Monitoring menyediakan telemetri mendalam per perangkat keras. Teknisi dapat memeriksa tegangan dan arus dari masing-masing 4 string MPPT per inverter, suhu semikonduktor heatsink IGBT untuk mencegah overheating, serta voltase dan suhu sel baterai per rak untuk mencegah thermal runaway. Pada kubikel LVMDP, parameter 3-fasa diukur lengkap mencakup faktor daya (Cos Phi) dan arus netral. Kami juga menyertakan tombol aksi cepat untuk mereset trip kontaktor PLC (%MW12) dan membuka antarmuka WebVisu Schneider M241 langsung dari browser."*

---

### SLIDE 7: TAB 3 - TREND & DATA LOG: AUDIT HISTORIS & LOGGING MANDIRI
* **Konten Visual**:
  - Screenshot grafik runtun waktu multi-variabel dan tabel data log telemetri.
* **Naskah Presenter**:
  > *"Untuk kebutuhan audit kinerja dan pelaporan berkala ke manajemen maupun PLN/ESDM, Tab 3 menyajikan visualisasi grafik runtun waktu interaktif. Empat parameter kunci—radiasi matahari, daya panel, beban warga, dan kapasitas baterai—dapat diplot bersamaan dengan pilihan interval 5 detik, 1 menit, atau 10 menit. Seluruh data historis disajikan dalam tabel terperinci yang dapat diekspor menjadi file CSV Excel atau dokumen PDF hanya dengan satu kali klik. Perekaman data ini ditangani oleh Background Logging Daemon yang bekerja mandiri di server lokal selama 24 jam tanpa terpengaruh apakah browser dibuka atau ditutup."*

---

### SLIDE 8: TAB 4 - KONFIGURASI AREA & REPLIKASI 7 WILAYAH
* **Konten Visual**:
  - Screenshot antarmuka Konfigurasi Area, Wizard Replikasi 1-Klik, dan manajemen hak akses RBAC.
* **Naskah Presenter**:
  > *"Tab 4 Konfigurasi Area adalah kunci dari portabilitas sistem kami. Melalui fitur Replication Setup Wizard, teknisi cukup mengklik nama desa dari 7 wilayah yang dituju, dan seluruh parameter—mulai dari IP inverter, alamat PLC, kuota harian desa, titik koordinat GPS, hingga topik broker MQTT—akan otomatis terkonfigurasi dalam hitungan detik. Kami juga menerapkan Role-Based Access Control (RBAC) 3 tingkat: Operator Lapangan hanya memiliki hak baca sederhana, Supervisor Site dapat mengontrol beban darurat, dan Lead Engineer memiliki akses penuh ke konfigurasi register dan uji PING hardware."*

---

### SLIDE 9: RELIABILITAS SISTEM & KEAMANAN 3T
* **Konten Visual**:
  - 4 Kotak Fitur: Standalone Native Binary (EXE), Proteksi Anti-Inspect, Auto-Recovery Fault Tolerance, dan Operasional 1-Klik.
* **Naskah Presenter**:
  > *"Untuk memastikan sistem dapat bertahan di medan operasional terpencil, kami menerapkan 4 pilar rekayasa keandalan: Pertama, sistem telah dikompilasi menjadi Standalone Executable (SSC_Dashboard.exe) tanpa membutuhkan instalasi Python atau compiler di PC lapangan. Kedua, kami memasang proteksi anti-inspect di mana tombol F12, Developer Tools, dan klik kanan dikunci, serta logika JavaScript diobfuskasi untuk menjaga keamanan sistem. Ketiga, sistem memiliki toleransi kegagalan (fault tolerance) di mana jika kabel sensor terputus, dashboard tidak akan mengalami crash melainkan menampilkan nilai safe-fallback dan otomatis melakukan rekoneksi berkala. Keempat, seluruh operasional dilengkapi skrip batch otomatis sehingga operator dapat menyalakan sistem hanya dengan 1 kali klik."*

---

### SLIDE 10: KESIMPULAN & PENUTUP
* **Konten Visual**:
  - 3 Poin Kesimpulan: Keandalan Energi 24 Jam, Standar SCADA Industri Tinggi, dan Kesiapan Replikasi Nasional.
  - Kotak Penutup: Kolom Sesi Tanya Jawab (Q&A) & Ucapan Terima Kasih.
* **Naskah Presenter**:
  > *"Sebagai kesimpulan, Dashboard SCADA & RMS PLTS Hybrid 200 kWp / 400 kWh ini telah berhasil menjembatani teknologi SCADA industri berstandar tinggi dengan kesederhanaan pengoperasian bagi warga lokal di daerah terluar Indonesia. Sistem ini memastikan transparansi energi, memitigasi risiko pemadaman listrik sebelum malam hari, dan siap direplikasi secara instan di seluruh penjuru nusantara. Terima kasih atas perhatian Bapak/Ibu sekalian, waktu dan tempat saya persilakan untuk sesi tanya jawab."*

---
*Slide deck PowerPoint dapat langsung dibuka dan disunting menggunakan Microsoft PowerPoint, Google Slides, atau WPS Office.*

