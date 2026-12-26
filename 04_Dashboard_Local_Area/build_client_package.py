import os
import shutil
import subprocess
import re

ROOT_DIR = os.path.dirname(os.path.abspath(__file__))
CLIENT_DIR = os.path.join(ROOT_DIR, "APP_PLTS")

print("[*] Menyiapkan folder aplikasi khusus klien (APP_PLTS)...")

if os.path.exists(CLIENT_DIR):
    shutil.rmtree(CLIENT_DIR)
os.makedirs(CLIENT_DIR, exist_ok=True)

# 1. Salin Executable Utama (Murni Binary, Tanpa Python Source)
print("[*] Menyalin SSC_Dashboard.exe dan dependensi _internal...")
shutil.copy2(os.path.join(ROOT_DIR, "dist", "SSC_Dashboard", "SSC_Dashboard.exe"), os.path.join(CLIENT_DIR, "SSC_Dashboard.exe"))

# Salin _internal
shutil.copytree(os.path.join(ROOT_DIR, "dist", "SSC_Dashboard", "_internal"), os.path.join(CLIENT_DIR, "_internal"), dirs_exist_ok=True)

# Pastikan tidak ada file .py yang tersisa di _internal
for root, dirs, files in os.walk(os.path.join(CLIENT_DIR, "_internal")):
    for f in files:
        if f.endswith(".py") or f.endswith(".pyc.bak") or f.endswith(".tmp"):
            try:
                os.remove(os.path.join(root, f))
            except Exception:
                pass

# 2. Salin Aset Gambar & Logo
print("[*] Menyalin aset gambar dan logo...")
shutil.copytree(os.path.join(ROOT_DIR, "assets"), os.path.join(CLIENT_DIR, "assets"), dirs_exist_ok=True)

# 3. Salin Konfigurasi 7 Wilayah & Config Default
print("[*] Menyalin template konfigurasi 7 Wilayah...")
shutil.copytree(os.path.join(ROOT_DIR, "CONFIG_7_WILAYAH"), os.path.join(CLIENT_DIR, "CONFIG_7_WILAYAH"), dirs_exist_ok=True)
shutil.copy2(os.path.join(ROOT_DIR, "config.json"), os.path.join(CLIENT_DIR, "config.json"))

# 4. Salin Stylesheet CSS
print("[*] Menyalin styles.css...")
shutil.copy2(os.path.join(ROOT_DIR, "styles.css"), os.path.join(CLIENT_DIR, "styles.css"))

# 5. Obfuskasi JavaScript (app.js)
print("[*] Mengobfuskasi app.js (Enkripsi string hex & pengacakan variabel logika)...")
obf_target = os.path.join(CLIENT_DIR, "app.js")
cmd = [
    "cmd", "/c", "npx", "javascript-obfuscator",
    os.path.join(ROOT_DIR, "app.js"),
    "--output", obf_target,
    "--compact", "true",
    "--string-array", "true",
    "--string-array-threshold", "0.8"
]
ret = subprocess.run(cmd, capture_output=True, text=True)
if ret.returncode != 0 or not os.path.exists(obf_target):
    print(f"[!] Warning: javascript-obfuscator gagal, fallback ke terser: {ret.stderr}")
    cmd_terser = [
        "cmd", "/c", "npx", "terser",
        os.path.join(ROOT_DIR, "app.js"),
        "-c", "-m", "--comments", "false",
        "-o", obf_target
    ]
    subprocess.run(cmd_terser, check=True)

# 6. Proteksi HTML (Disable F12, Right Click, Inspect Element)
print("[*] Memasang proteksi anti-inspect (Disable F12 & Klik Kanan) pada index.html dan setup.html...")
protect_script = """
  <!-- PROTEKSI KEAMANAN KLIEN: NONAKTIFKAN KLIK KANAN & DEVELOPER TOOLS (F12) -->
  <script>
    document.addEventListener('contextmenu', function(e) { e.preventDefault(); return false; });
    document.addEventListener('keydown', function(e) {
      if (e.key === 'F12' || (e.ctrlKey && e.shiftKey && (e.key === 'I' || e.key === 'i' || e.key === 'J' || e.key === 'j' || e.key === 'C' || e.key === 'c')) || (e.ctrlKey && (e.key === 'U' || e.key === 'u' || e.key === 'S' || e.key === 's'))) {
        e.preventDefault();
        return false;
      }
    });
  </script>
</head>
"""

for html_file in ["index.html", "setup.html"]:
    src_path = os.path.join(ROOT_DIR, html_file)
    dst_path = os.path.join(CLIENT_DIR, html_file)
    with open(src_path, "r", encoding="utf-8") as f:
        content = f.read()
    
    # Sisipkan script proteksi sebelum </head>
    if "</head>" in content:
        content = content.replace("</head>", protect_script)
    
    with open(dst_path, "w", encoding="utf-8") as f:
        f.write(content)

# Salin juga file web yang terproteksi ke _internal di dalam CLIENT_DIR
shutil.copy2(os.path.join(CLIENT_DIR, "index.html"), os.path.join(CLIENT_DIR, "_internal", "index.html"))
shutil.copy2(os.path.join(CLIENT_DIR, "setup.html"), os.path.join(CLIENT_DIR, "_internal", "setup.html"))
shutil.copy2(os.path.join(CLIENT_DIR, "styles.css"), os.path.join(CLIENT_DIR, "_internal", "styles.css"))
shutil.copy2(os.path.join(CLIENT_DIR, "app.js"), os.path.join(CLIENT_DIR, "_internal", "app.js"))

# 7. Siapkan Folder Logs Bersih
print("[*] Menyiapkan struktur folder logs...")
logs_dst = os.path.join(CLIENT_DIR, "logs")
os.makedirs(logs_dst, exist_ok=True)
if os.path.exists(os.path.join(ROOT_DIR, "logs", "daily_balance_history.json")):
    shutil.copy2(os.path.join(ROOT_DIR, "logs", "daily_balance_history.json"), os.path.join(logs_dst, "daily_balance_history.json"))

# 8. Salin Batch Script Pembantu untuk Operator
print("[*] Menyalin skrip operasional Windows 1-Klik...")
batch_files = [
    "1_KLIK_MULAI_DASHBOARD.bat",
    "2_SETUP_WILAYAH_BROWSER.bat",
    "3_CEK_KONEKSI_DEVICE.bat",
    "4_HAPUS_AUTOSTART_WINDOWS.bat",
    "5_BACKUP_DATABASE.bat",
    "6_DIAGNOSTIK_JARINGAN.bat",
    "BACA_SAYA_PANDUAN_SETUP_3T.txt",
    "PANDUAN_SETUP_SCADA_PLTS_3T.docx",
    "PANDUAN_SETUP_IP_CONVERTER.txt",
    "setting_ip_lan_otomatis.ps1",
    "diagnostik_jaringan.ps1"
]

for bf in batch_files:
    src_f = os.path.join(ROOT_DIR, bf)
    if not os.path.exists(src_f):
        src_f = os.path.join(ROOT_DIR, "SIAP_DEPLOY_PC_BARU", bf)
    if os.path.exists(src_f):
        shutil.copy2(src_f, os.path.join(CLIENT_DIR, bf))

# 9. Salin Alat Testing Opsional (Simulator PLC, Cloud VPS, Tester Converter RS485, Pyranometer WP-2S)
print("[*] Menyalin paket Alat Testing Opsional...")
testing_src = os.path.join(ROOT_DIR, "ALAT_TESTING_OPSIONAL")
if not os.path.exists(testing_src):
    testing_src = os.path.join(ROOT_DIR, "SIAP_DEPLOY_PC_BARU", "ALAT_TESTING_OPSIONAL")
if os.path.exists(testing_src):
    shutil.copytree(testing_src, os.path.join(CLIENT_DIR, "ALAT_TESTING_OPSIONAL"), dirs_exist_ok=True)

# 10. Salin Referensi & Manual (Hanya PDF, DOCX, dan Gambar - Tanpa Script Dev .py/.ps1)
ref_src = os.path.abspath(os.path.join(ROOT_DIR, "..", "..", "05_Referensi_dan_Manual"))
ref_dst = os.path.join(CLIENT_DIR, "REFERENSI DAN MANUAL")
if os.path.exists(ref_src):
    print("[*] Menyalin Referensi dan Manual ke paket klien...")
    def ignore_dev_scripts(dir_path, filenames):
        return [f for f in filenames if f.endswith(".py") or f.endswith(".ps1") or f.endswith(".tmp") or f.startswith("~$")]
    shutil.copytree(ref_src, ref_dst, ignore=ignore_dev_scripts, dirs_exist_ok=True)

# Buat file README Khusus Klien
client_readme = """================================================================================
  SSC PLTS HYBRID 200 kWp / 400 kWh - SCADA & RMS DASHBOARD CLIENT RELEASE
  PT. SURYA SEMESTA CEMERLANG (SSC) - TRI MITRA OTOMASI (TMO)
================================================================================

PANDUAN MENJALANKAN DI PC / LAPTOP LAPANGAN (OFFLINE & STANDALONE):

1. CARA MENJALANKAN (1-KLIK):
   - Klik 2x pada file: "1_KLIK_MULAI_DASHBOARD.bat"
   - Server SCADA akan aktif dan otomatis membuka Dashboard di browser:
     http://localhost:8080

2. JIKA PC BARU / BELUM DISIKRONKAN WILAYAH:
   - Klik 2x pada: "2_SETUP_WILAYAH_BROWSER.bat"
   - Pilih salah satu dari 7 Wilayah yang sesuai pada wizard setup.

3. MENGUJI KONEKSI KE PERANGKAT HARDWARE:
   - Klik 2x pada: "3_CEK_KONEKSI_DEVICE.bat"
   - Skrip akan otomatis menguji ping ke:
     * Inverter Deye / PUSR Converter (10.10.10.6)
     * PLC Schneider M241 (10.10.10.4)

4. JIKA BUTUH BANTUAN TEKNIS:
   - Silakan baca dokumen: "PANDUAN_SETUP_SCADA_PLTS_3T.docx"

CATATAN KEAMANAN:
Aplikasi ini adalah paket komersial mandiri (standalone executable). Seluruh modul
telah terkompilasi dan tidak membutuhkan instalasi Python ataupun dependensi eksternal.
================================================================================
"""
with open(os.path.join(CLIENT_DIR, "PETUNJUK_OPERATOR_CLIENT.txt"), "w", encoding="utf-8") as f:
    f.write(client_readme)

print("[OK] Seluruh file paket distribusi klien berhasil disiapkan!")

