# Developer Tools, Diagnostics, and Documentation References

Folder ini berisi skrip uji coba internal, skrip diagnostik perangkat keras, generator konfigurasi, serta dokumen referensi protokol Modbus yang digunakan selama masa pengembangan sistem.

---

## Daftar Berkas & Fungsinya:

1. **`test_tcp_gateway.py`**
   - Skrip pengujian koneksi dan polling register Modbus TCP Gateway (RS-485 to Ethernet).
   - Digunakan untuk memvalidasi gateway hardware di lapangan (misal Moxa NPort / Waveshare) sebelum integrasi ke `server.py`.

2. **`check_inv1_raw.py`**
   - Skrip pembacaan raw bytes serial RS-485 langsung ke Inverter Unit 1.
   - Berguna untuk mendebug respon CRC Modbus RTU dan framing data inverter Deye / sejenisnya.

3. **`dump_test.py`**
   - Skrip pengujian cepat / inspeksi payload data Modbus PLC Schneider M241 dan format holding register.

4. **`generate_7_configs.py`**
   - Skrip generator otomatis yang digunakan untuk membuat berkas konfigurasi template bagi 7 area PLTS 3T (`config_area_01_labobar.json` s/d `config_area_07_samparong.json`).

5. **`deye_extracted_regs.txt`**
   - Tabel pemetaan alamat register holding Modbus inverter Deye SUN-series (Power, Grid Voltage, Current, Frequency, Battery SOC, Error Code, dll).

6. **`deye_modbus_doc_text.txt`**
   - Ekstrak teks dokumen resmi protokol komunikasi Modbus Deye Inverter untuk rujukan teknis.

7. **`config_backup_before_setup.json`**
   - Salinan cadangan konfigurasi awal sebelum penerapan visual setup wizard.
