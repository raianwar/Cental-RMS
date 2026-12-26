# Panduan Membuat & Menjalankan Dashboard sebagai .EXE (Windows Standalone)
## SSC PLTS Hybrid - Local Area SCADA & RMS Dashboard

---

### Jawaban: **Sangat Bisa!**
Aplikasi Python ini dapat dijadikan file executable Windows (`.exe`) standalone menggunakan **PyInstaller**.

Dengan file `.exe`:
- **Komputer di lapangan TIDAK perlu install Python** sama sekali.
- **TIDAK perlu Docker atau WSL**.
- Operator/teknisi cukup **klik dua kali** file `SSC_Dashboard.exe`, server akan otomatis berjalan dan browser (Chrome/Edge) akan langsung terbuka ke tampilan dashboard `http://localhost:8080`.
- File konfigurasi `config.json` dan folder `logs/` tetap berada di samping file `.exe` sehingga bisa diedit dengan Notepad kapan saja jika ada perubahan IP gateway atau port.

---

### 📋 Dua Cara Menjalankan dengan Mudah di Windows

Kami telah menyiapkan dua opsi siap pakai di dalam folder project:

---

#### 🟢 OPSI A: Launcher 1-Klik (`JALANKAN_DASHBOARD.bat`) — *Instan Tanpa Compile*
Jika di PC tersebut sudah ada Python:
1. Cukup klik dua kali file:
   [`JALANKAN_DASHBOARD.bat`](file:///c:/Raihan/Project/SSC%20Panel%20Surya/01_RMS/04_Dashboard_Local_Area/JALANKAN_DASHBOARD.bat)
2. Browser akan otomatis terbuka ke `http://localhost:8080` dan server langsung aktif mem-polling data.

---

#### 🔵 OPSI B: Menjadi File `.exe` Murni Portable (`BUILD_EXE.bat`) — *Untuk PC Lapangan Tanpa Python*
Untuk menghasilkan file `.exe` yang bisa dicopy ke flashdisk dan dijalankan di PC Windows mana saja:

1. **Jalankan skrip build**:
   Klik dua kali file:
   [`BUILD_EXE.bat`](file:///c:/Raihan/Project/SSC%20Panel%20Surya/01_RMS/04_Dashboard_Local_Area/BUILD_EXE.bat)
   *(Atau jalankan dari terminal: `.\BUILD_EXE.bat`)*

2. Skrip akan otomatis:
   - Menginstall library `pyinstaller` dan `pyserial`.
   - Meng-compile backend Python beserta frontend (`index.html`, `styles.css`, `app.js`, `config.json`).
   - Menghasilkan folder hasil compile di:
     `dist\SSC_Dashboard\`

3. **Hasil yang didapatkan**:
   Di dalam folder `dist\SSC_Dashboard\`, akan terdapat:
   ```
   dist\
   └── SSC_Dashboard\
       ├── SSC_Dashboard.exe    <-- FILE UTAMA (Tinggal double click!)
       ├── config.json          <-- Konfigurasi IP gateway / serial COM port
       ├── index.html           <-- Tampilan Web SCADA
       ├── styles.css
       ├── app.js
       └── logs\                <-- Arsip CSV rekaman telemetri per 1 menit
   ```

4. **Distribusi ke PC Lapangan**:
   Cukup copy seluruh folder `dist\SSC_Dashboard\` ke flashdisk, lalu paste ke PC lapangan (misalnya di `C:\SSC_Dashboard\`).
   Klik kanan `SSC_Dashboard.exe` -> **Send to Desktop (create shortcut)**.
   Selesai! Teknisi cukup double-click icon di Desktop.

---

### ⚙️ Bagaimana Cara Mengubah IP / Port Gateway pada `.exe`?
Teknisi lapangan tidak perlu meng-compile ulang `.exe` jika IP gateway berubah:
1. Buka file `config.json` yang ada di samping file `SSC_Dashboard.exe` menggunakan **Notepad**.
2. Ubah baris `host`:
   ```json
   "inverterGateway": {
     "enabled": true,
     "host": "192.168.1.201",
     "port": 502
   }
   ```
3. Simpan (Ctrl+S) lalu restart `SSC_Dashboard.exe`.
