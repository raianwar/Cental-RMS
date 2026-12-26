import os
from pptx import Presentation
from pptx.util import Inches, Pt
from pptx.enum.text import PP_ALIGN
from pptx.enum.shapes import MSO_SHAPE
from pptx.dml.color import RGBColor
from PIL import Image

ROOT_DIR = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", ".."))
BRAIN_DIR = r"C:\Users\TMO Engineering\.gemini\antigravity\brain\8a0d8b06-1387-4717-a8e2-c8c2f7753bc4\.user_uploaded"
ASSETS_DIR = os.path.join(ROOT_DIR, "assets")
CROPS_DIR = os.path.join(ASSETS_DIR, "ppt_crops")
os.makedirs(CROPS_DIR, exist_ok=True)

# 1. Siapkan Gambar Crop Tajam
img_tab1 = os.path.join(BRAIN_DIR, "media_1794037327643_0c6f76d7.jpg")
img_tab2 = os.path.join(BRAIN_DIR, "media_1794037335257_4ab14745.jpg")
img_tab3 = os.path.join(BRAIN_DIR, "media_1794037341775_5bee9538.jpg")
img_tab4 = os.path.join(BRAIN_DIR, "media_1794037348786_8621ba6a.jpg")

im1 = Image.open(img_tab1)
w1, h1 = im1.size

# Crop Flow Graph + Weather Inline
crop_flow_path = os.path.join(CROPS_DIR, "tab1_flow_weather.jpg")
im1.crop((0, int(h1 * 0.05), w1, int(h1 * 0.385))).save(crop_flow_path, quality=95)

# Crop Neraca + Weather History + 3 Cards
crop_neraca_path = os.path.join(CROPS_DIR, "tab1_neraca_weather_cards.jpg")
im1.crop((0, int(h1 * 0.38), w1, int(h1 * 0.98))).save(crop_neraca_path, quality=95)

# Crop Tab 2 (Device Monitoring)
im2 = Image.open(img_tab2)
w2, h2 = im2.size
crop_tab2_path = os.path.join(CROPS_DIR, "tab2_devices.jpg")
im2.crop((0, int(h2 * 0.05), w2, int(h2 * 0.98))).save(crop_tab2_path, quality=95)

# Crop Tab 3 (Trend & Log)
im3 = Image.open(img_tab3)
w3, h3 = im3.size
crop_tab3_path = os.path.join(CROPS_DIR, "tab3_trend_log.jpg")
im3.crop((0, int(h3 * 0.05), w3, int(h3 * 0.98))).save(crop_tab3_path, quality=95)

# Crop Tab 4 (Config)
im4 = Image.open(img_tab4)
w4, h4 = im4.size
crop_tab4_path = os.path.join(CROPS_DIR, "tab4_config.jpg")
im4.crop((0, int(h4 * 0.05), w4, int(h4 * 0.98))).save(crop_tab4_path, quality=95)

logo_ssc = os.path.join(ASSETS_DIR, "logo-ssc.png")
logo_tmo = os.path.join(ASSETS_DIR, "logo-tmo.png")

# 2. Inisialisasi Presentasi Widescreen 16:9
prs = Presentation()
prs.slide_width = Inches(13.333)
prs.slide_height = Inches(7.5)
blank_layout = prs.slide_layouts[6]

# Palet Warna SCADA Dark & Tech
C_BG = RGBColor(11, 19, 37)          # Deep Navy
C_CARD_BG = RGBColor(18, 28, 45)     # Slate Navy Card
C_CARD_BORDER = RGBColor(38, 54, 78) # Subtle Border
C_TEXT_MAIN = RGBColor(255, 255, 255)# White
C_TEXT_MUTED = RGBColor(148, 163, 184)# Slate 400
C_CYAN = RGBColor(0, 242, 254)       # Accent Cyan
C_AMBER = RGBColor(245, 158, 11)     # Accent Gold
C_GREEN = RGBColor(16, 185, 129)     # Accent Emerald
C_BLUE = RGBColor(56, 189, 248)      # Sky Blue

def set_bg(slide):
    background = slide.background
    fill = background.fill
    fill.solid()
    fill.fore_color.rgb = C_BG

def add_header(slide, cat_text, title_text, subtitle_text):
    # Category Pill
    tb_cat = slide.shapes.add_textbox(Inches(0.8), Inches(0.45), Inches(8), Inches(0.35))
    p_cat = tb_cat.text_frame.paragraphs[0]
    p_cat.text = cat_text.upper()
    p_cat.font.name = "Segoe UI"
    p_cat.font.size = Pt(10)
    p_cat.font.bold = True
    p_cat.font.color.rgb = C_CYAN
    
    # Title
    tb_title = slide.shapes.add_textbox(Inches(0.8), Inches(0.75), Inches(9.5), Inches(0.55))
    p_title = tb_title.text_frame.paragraphs[0]
    p_title.text = title_text
    p_title.font.name = "Segoe UI"
    p_title.font.size = Pt(22)
    p_title.font.bold = True
    p_title.font.color.rgb = C_TEXT_MAIN

    # Subtitle
    tb_sub = slide.shapes.add_textbox(Inches(0.8), Inches(1.3), Inches(9.5), Inches(0.4))
    p_sub = tb_sub.text_frame.paragraphs[0]
    p_sub.text = subtitle_text
    p_sub.font.name = "Segoe UI"
    p_sub.font.size = Pt(11)
    p_sub.font.color.rgb = C_TEXT_MUTED

    # Small Top Right Logos
    if os.path.exists(logo_ssc):
        slide.shapes.add_picture(logo_ssc, Inches(11.2), Inches(0.5), height=Inches(0.45))
    if os.path.exists(logo_tmo):
        slide.shapes.add_picture(logo_tmo, Inches(12.1), Inches(0.5), height=Inches(0.45))

    # Divider line
    line = slide.shapes.add_shape(MSO_SHAPE.RECTANGLE, Inches(0.8), Inches(1.7), Inches(11.733), Inches(0.02))
    line.fill.solid()
    line.fill.fore_color.rgb = C_CARD_BORDER
    line.line.color.rgb = C_CARD_BORDER

def add_card(slide, left, top, width, height, title=None, title_color=C_CYAN):
    card = slide.shapes.add_shape(MSO_SHAPE.ROUNDED_RECTANGLE, left, top, width, height)
    card.fill.solid()
    card.fill.fore_color.rgb = C_CARD_BG
    card.line.color.rgb = C_CARD_BORDER
    card.line.width = Pt(1)
    
    if title:
        tb = slide.shapes.add_textbox(left + Inches(0.2), top + Inches(0.15), width - Inches(0.4), Inches(0.4))
        p = tb.text_frame.paragraphs[0]
        p.text = title
        p.font.name = "Segoe UI"
        p.font.size = Pt(12)
        p.font.bold = True
        p.font.color.rgb = title_color
    return card

# ==============================================================================
# SLIDE 1: COVER / TITLE SLIDE
# ==============================================================================
s1 = prs.slides.add_slide(blank_layout)
set_bg(s1)

# Logos Top Right
if os.path.exists(logo_ssc):
    s1.shapes.add_picture(logo_ssc, Inches(10.2), Inches(0.8), height=Inches(0.75))
if os.path.exists(logo_tmo):
    s1.shapes.add_picture(logo_tmo, Inches(11.6), Inches(0.8), height=Inches(0.75))

# Category Badge
badge = s1.shapes.add_shape(MSO_SHAPE.ROUNDED_RECTANGLE, Inches(1.0), Inches(1.6), Inches(4.5), Inches(0.4))
badge.fill.solid()
badge.fill.fore_color.rgb = RGBColor(16, 40, 60)
badge.line.color.rgb = C_CYAN
p_badge = badge.text_frame.paragraphs[0]
p_badge.text = "SISTEM MONITORING TERPADU (SCADA & RMS)"
p_badge.alignment = PP_ALIGN.CENTER
p_badge.font.name = "Segoe UI"
p_badge.font.size = Pt(11)
p_badge.font.bold = True
p_badge.font.color.rgb = C_CYAN

# Main Title
tb_m1 = s1.shapes.add_textbox(Inches(1.0), Inches(2.2), Inches(11.0), Inches(1.4))
tf_m1 = tb_m1.text_frame
tf_m1.word_wrap = True
p_m1 = tf_m1.paragraphs[0]
p_m1.text = "PLTS HYBRID 200 kWp / 400 kWh"
p_m1.font.name = "Segoe UI"
p_m1.font.size = Pt(36)
p_m1.font.bold = True
p_m1.font.color.rgb = C_TEXT_MAIN

# Subtitle
tb_sub1 = s1.shapes.add_textbox(Inches(1.0), Inches(3.6), Inches(11.0), Inches(0.8))
p_sub1 = tb_sub1.text_frame.paragraphs[0]
p_sub1.text = "Dashboard Kontrol Lapangan, Pemantauan Telemetri Real-Time, & Manajemen Energi untuk 7 Wilayah 3T Indonesia"
p_sub1.font.name = "Segoe UI"
p_sub1.font.size = Pt(16)
p_sub1.font.color.rgb = C_BLUE

# Info Cards Bottom (3 Columns)
col_w = Inches(3.6)
top_c = Inches(4.7)

# Card 1: Pelaksana Proyek
add_card(s1, Inches(1.0), top_c, col_w, Inches(1.8), title="PENGEMBANG & KONSULTAN", title_color=C_AMBER)
tb = s1.shapes.add_textbox(Inches(1.2), top_c + Inches(0.55), col_w - Inches(0.4), Inches(1.1))
tf = tb.text_frame
tf.word_wrap = True
tf.paragraphs[0].text = "• PT. Surya Semesta Cemerlang (SSC)\n• PT. Tri Mitra Otomasi (TMO)\n• Lead Engineer: Raihan"
for p in tf.paragraphs:
    p.font.name = "Segoe UI"
    p.font.size = Pt(11)
    p.font.color.rgb = C_TEXT_MAIN

# Card 2: 7 Wilayah Target
add_card(s1, Inches(4.85), top_c, col_w, Inches(1.8), title="7 WILAYAH 3T TERPENCIL", title_color=C_CYAN)
tb = s1.shapes.add_textbox(Inches(5.05), top_c + Inches(0.55), col_w - Inches(0.4), Inches(1.1))
tf = tb.text_frame
tf.word_wrap = True
tf.paragraphs[0].text = "1. Labobar (Area-01)   5. Lingada\n2. Nurkat                    6. Langaliwu\n3. Woja                       7. Samparong\n4. Romnus"
for p in tf.paragraphs:
    p.font.name = "Segoe UI"
    p.font.size = Pt(10.5)
    p.font.color.rgb = C_TEXT_MAIN

# Card 3: Spesifikasi Sistem
add_card(s1, Inches(8.7), top_c, col_w, Inches(1.8), title="SPESIFIKASI TEKNIS", title_color=C_GREEN)
tb = s1.shapes.add_textbox(Inches(8.9), top_c + Inches(0.55), col_w - Inches(0.4), Inches(1.1))
tf = tb.text_frame
tf.word_wrap = True
tf.paragraphs[0].text = "• PV: 200 kWp (4x Deye 50 kW)\n• BESS: 400 kWh LiFePO4 (CAN-Bus)\n• PLC: Schneider M241 (Modbus TCP)\n• Sensor: Pyranometer WP-2S (RS-485)"
for p in tf.paragraphs:
    p.font.name = "Segoe UI"
    p.font.size = Pt(10.5)
    p.font.color.rgb = C_TEXT_MAIN


# ==============================================================================
# SLIDE 2: LATAR BELAKANG & TANTANGAN 3T
# ==============================================================================
s2 = prs.slides.add_slide(blank_layout)
set_bg(s2)
add_header(s2, "01. LATAR BELAKANG & TUJUAN", "Tantangan Elektrifikasi 7 Wilayah 3T & Kebutuhan SCADA Mandiri", "Mengapa PLTS Terpencil Membutuhkan Sistem Monitoring Khusus yang Tangguh & Mandiri")

card_w = Inches(3.64)
c_top = Inches(2.0)
c_h = Inches(4.8)

# Card 1: Tantangan Infrastruktur
add_card(s2, Inches(0.8), c_top, card_w, c_h, title="1. ISOLASI GEOGRAFIS & KONEKSI", title_color=C_AMBER)
tb = s2.shapes.add_textbox(Inches(1.0), c_top + Inches(0.6), card_w - Inches(0.4), c_h - Inches(0.8))
tf = tb.text_frame
tf.word_wrap = True
tf.paragraphs[0].text = "Tantangan Nyata di Lapangan:\n• Desa 3T berada di kepulauan terpencil tanpa akses internet stabil.\n• SCADA konvensional berbasis cloud murni sering gagal loading saat koneksi satelit terputus.\n\nSolusi Rekayasa Kami:\n✔ Sistem Standalone 100% Offline (Executable mandiri di PC lokal).\n✔ Local Time-Series Database untuk pencatatan tanpa henti.\n✔ Auto-Sync saat koneksi internet tersedia."
for p in tf.paragraphs:
    p.font.name = "Segoe UI"
    p.font.size = Pt(11)
    p.font.color.rgb = C_TEXT_MAIN

# Card 2: Keterbatasan Operator Lokal
add_card(s2, Inches(4.84), c_top, card_w, c_h, title="2. ERGONOMI DUA LEVEL PENGGUNA", title_color=C_CYAN)
tb = s2.shapes.add_textbox(Inches(5.04), c_top + Inches(0.6), card_w - Inches(0.4), c_h - Inches(0.8))
tf = tb.text_frame
tf.word_wrap = True
tf.paragraphs[0].text = "Tantangan Pengoperasian:\n• Operator lokal di pulau seringkali adalah warga desa non-teknisi elektro.\n• Antarmuka SCADA rumit meningkatkan risiko kesalahan operasional.\n\nSolusi Rekayasa Kami:\n✔ Tab 1: Kontrol Operator (Simpel, visual alur daya, tanpa border rumit, warna kontras tinggi).\n✔ Tab 2: Device Monitoring untuk kebutuhan teknisi & engineer ahli.\n✔ Navigasi intuitif berbasis ikon."
for p in tf.paragraphs:
    p.font.name = "Segoe UI"
    p.font.size = Pt(11)
    p.font.color.rgb = C_TEXT_MAIN

# Card 3: Standardisasi 7 Wilayah
add_card(s2, Inches(8.88), c_top, card_w, c_h, title="3. REPLIKASI CEPAT 7 WILAYAH", title_color=C_GREEN)
tb = s2.shapes.add_textbox(Inches(9.08), c_top + Inches(0.6), card_w - Inches(0.4), c_h - Inches(0.8))
tf = tb.text_frame
tf.word_wrap = True
tf.paragraphs[0].text = "Tantangan Implementasi Multi-Site:\n• Penggelaran proyek secara simultan pada 7 pulau berbeda.\n• Konfigurasi manual per site memakan waktu dan rentan salah ketik IP/port.\n\nSolusi Rekayasa Kami:\n✔ Wizard Setup Replikasi 1-Klik.\n✔ Cukup pilih nama desa, seluruh parameter kuota, IP, GPS, dan topik MQTT berganti otomatis.\n✔ Waktu deployment hemat 90%."
for p in tf.paragraphs:
    p.font.name = "Segoe UI"
    p.font.size = Pt(11)
    p.font.color.rgb = C_TEXT_MAIN


# ==============================================================================
# SLIDE 3: ARSITEKTUR SISTEM & TOPOLOGI KOMUNIKASI
# ==============================================================================
s3 = prs.slides.add_slide(blank_layout)
set_bg(s3)
add_header(s3, "02. ARSITEKTUR SISTEM", "Topologi Komunikasi Perangkat Keras Multi-Protokol Industri", "Integrasi Handal: Modbus RTU (RS-485), CAN Bus, Modbus TCP/IP, & MQTT Gateway")

# 4 Pillars of Hardware
box_w = Inches(2.78)
box_gap = Inches(0.2)
b_top = Inches(2.0)
b_h = Inches(4.8)

# Hardware 1: Inverter
add_card(s3, Inches(0.8), b_top, box_w, b_h, title="INVERTER HYBRID", title_color=C_AMBER)
tb = s3.shapes.add_textbox(Inches(0.95), b_top + Inches(0.6), box_w - Inches(0.3), b_h - Inches(0.8))
tf = tb.text_frame
tf.word_wrap = True
tf.paragraphs[0].text = "• Model: 4x Deye SUN-50K-SG01HP3-EU-BM4\n• Kapasitas Total: 200 kWp AC\n• Protokol: Modbus RTU\n• Jalur Fisik: RS-485 (COM4)\n• Baudrate: 9600 bps\n• Data: 4 String PV MPPT, Arus/Tegangan 3-Fasa, Suhu IGBT Heat Sink, Daya Baterai."
for p in tf.paragraphs:
    p.font.name = "Segoe UI"
    p.font.size = Pt(10)
    p.font.color.rgb = C_TEXT_MAIN

# Hardware 2: BESS
add_card(s3, Inches(0.8 + 2.98), b_top, box_w, b_h, title="BATERAI BESS", title_color=C_CYAN)
tb = s3.shapes.add_textbox(Inches(0.95 + 2.98), b_top + Inches(0.6), box_w - Inches(0.3), b_h - Inches(0.8))
tf = tb.text_frame
tf.word_wrap = True
tf.paragraphs[0].text = "• Kapasitas: 400 kWh (4x Rack 100 kWh / 200 Ah)\n• Tipe Sel: LiFePO4 High-Voltage\n• Protokol: CAN Bus ke Master Inverter\n• Kecepatan: 250 kbps\n• Data: State of Charge (SOC 0-100%), Arus Charge/Discharge, Tegangan Bus DC, Suhu Sel Baterai."
for p in tf.paragraphs:
    p.font.name = "Segoe UI"
    p.font.size = Pt(10)
    p.font.color.rgb = C_TEXT_MAIN

# Hardware 3: PLC & LVMDP
add_card(s3, Inches(0.8 + 2.98*2), b_top, box_w, b_h, title="PLC & LVMDP", title_color=C_BLUE)
tb = s3.shapes.add_textbox(Inches(0.95 + 2.98*2), b_top + Inches(0.6), box_w - Inches(0.3), b_h - Inches(0.8))
tf = tb.text_frame
tf.word_wrap = True
tf.paragraphs[0].text = "• Kontroler: Schneider Modicon M241\n• Power Meter: Schneider PM2230\n• Protokol: Modbus TCP/IP\n• IP Address: 10.10.10.4:502\n• Fungsi: Kontaktor beban utama (Q0.0), Reset Trip (%MW12), Pengukuran V, I, kW, kVAR, Cos Phi, dan Kuota Energi."
for p in tf.paragraphs:
    p.font.name = "Segoe UI"
    p.font.size = Pt(10)
    p.font.color.rgb = C_TEXT_MAIN

# Hardware 4: Weather Station
add_card(s3, Inches(0.8 + 2.98*3), b_top, box_w, b_h, title="WEATHER STATION", title_color=C_GREEN)
tb = s3.shapes.add_textbox(Inches(0.95 + 2.98*3), b_top + Inches(0.6), box_w - Inches(0.3), b_h - Inches(0.8))
tf = tb.text_frame
tf.word_wrap = True
tf.paragraphs[0].text = "• Sensor Utama: Pyranometer WP-2S\n• Sensor Tambahan: Suhu Ambien, Suhu Modul PV, Kelembaban, Anemometer Angin\n• Protokol: Modbus RTU\n• Jalur Fisik: USB-to-RS485 (COM3)\n• Baudrate: 9600 bps\n• Fungsi: Korelasi cuaca vs produksi listrik."
for p in tf.paragraphs:
    p.font.name = "Segoe UI"
    p.font.size = Pt(10)
    p.font.color.rgb = C_TEXT_MAIN


# ==============================================================================
# SLIDE 4: TAB 1 - FLOW GRAPH & WEATHER INLINE
# ==============================================================================
s4 = prs.slides.add_slide(blank_layout)
set_bg(s4)
add_header(s4, "03. TAB 1: KONTROL OPERATOR", "Flow Graph & Integrasi Cuaca Inline (Menyatu Tanpa Border)", "Visualisasi Alur Daya 5 Simpul Terpadu dengan Data Pyranometer Secara Seamless")

# Left Column: Features Card
left_w = Inches(5.2)
add_card(s4, Inches(0.8), Inches(2.0), left_w, Inches(4.8), title="FITUR FLOW GRAPH & WEATHER INLINE", title_color=C_CYAN)
tb = s4.shapes.add_textbox(Inches(1.0), Inches(2.6), left_w - Inches(0.4), Inches(4.0))
tf = tb.text_frame
tf.word_wrap = True
tf.paragraphs[0].text = (
    "1. Integrasi Cuaca Real-Time (Tanpa Border):\n"
    "   • ☀️ Radiasi Matahari: Iradiasi aktual (W/m²)\n"
    "   • ⏱️ Insolasi Harian: Akumulasi energi harian (kWh/m²)\n"
    "   • 🌡️ Suhu Area: Suhu lingkungan stasiun (°C)\n"
    "   • 💧 Kelembaban Relatif: Kelembaban udara (%RH)\n"
    "   • 💨 Kecepatan & Arah Angin: Kecepatan (m/s) & arah\n"
    "   • Menyatu di dalam kanvas alur daya tanpa garis pemisah.\n\n"
    "2. Diagram Mimik Aliran Daya 5 Simpul:\n"
    "   • Panel Surya (PV): Kapasitas kW & status pencahayaan\n"
    "   • Baterai BESS: Arah arus (Charge / Discharge / Offline)\n"
    "   • Inverter Hybrid: Pusat konversi energi DC ke AC 3-fasa\n"
    "   • Grid PLN: Ketersediaan jaringan luar back-up\n"
    "   • Beban Pemukiman: Pemakaian daya riil warga desa\n\n"
    "3. Status Pill Dinamis:\n"
    "   • Peringatan seketika jika baterai terputus atau inverter trip."
)
for p in tf.paragraphs:
    p.font.name = "Segoe UI"
    p.font.size = Pt(10.5)
    p.font.color.rgb = C_TEXT_MAIN

# Right Column: Image
if os.path.exists(crop_flow_path):
    img_card = add_card(s4, Inches(6.3), Inches(2.0), Inches(6.233), Inches(4.8))
    s4.shapes.add_picture(crop_flow_path, Inches(6.45), Inches(2.2), width=Inches(5.933))


# ==============================================================================
# SLIDE 5: TAB 1 - NERACA ENERGI & WEATHER HISTORY
# ==============================================================================
s5 = prs.slides.add_slide(blank_layout)
set_bg(s5)
add_header(s5, "04. TAB 1: KONTROL OPERATOR", "Neraca Energi Harian, Weather History, & Sakelar Beban", "Evaluasi Kuantitatif Kecukupan Energi Surya vs Beban Warga & Kontrol PLC")

# Left Column: Features Card
left_w = Inches(5.2)
add_card(s5, Inches(0.8), Inches(2.0), left_w, Inches(4.8), title="ANALISIS NERACA & SAKELAR BEBAN", title_color=C_AMBER)
tb = s5.shapes.add_textbox(Inches(1.0), Inches(2.6), left_w - Inches(0.4), Inches(4.0))
tf = tb.text_frame
tf.word_wrap = True
tf.paragraphs[0].text = (
    "1. Neraca Energi Harian (Surplus vs Defisit):\n"
    "   • Menghitung selisih matematis harian:\n"
    "     Neraca Netto = Produksi PV (kWh) - Beban Warga (kWh)\n"
    "   • 🟢 Batang Hijau: Surplus (cadangan baterai terisi penuh)\n"
    "   • 🔴 Batang Merah: Defisit (energi diambil dari baterai/grid)\n"
    "   • Filter rentang 30 hari, 14 hari, 7 hari, & ekspor CSV.\n\n"
    "2. Weather History (Korelasi Cuaca & Radiasi):\n"
    "   • Grafik runtun waktu dual-axis radiasi (W/m²) dan suhu (°C).\n"
    "   • Membuktikan secara ilmiah hubungan cuaca terik vs mendung terhadap pasokan energi harian.\n\n"
    "3. Tiga Card Kontrol Cepat Lapangan:\n"
    "   • Sakelar Beban Warga (Kontrol kontaktor Q0.0 via PLC)\n"
    "   • Produksi Tenaga Surya (Daya kW & energi harian)\n"
    "   • Kondisi Baterai BESS (SOC %, kWh, tegangan, suhu)"
)
for p in tf.paragraphs:
    p.font.name = "Segoe UI"
    p.font.size = Pt(10)
    p.font.color.rgb = C_TEXT_MAIN

# Right Column: Image
if os.path.exists(crop_neraca_path):
    img_card = add_card(s5, Inches(6.3), Inches(2.0), Inches(6.233), Inches(4.8))
    s5.shapes.add_picture(crop_neraca_path, Inches(6.45), Inches(2.15), width=Inches(5.933))


# ==============================================================================
# SLIDE 6: TAB 2 - DEVICE MONITORING
# ==============================================================================
s6 = prs.slides.add_slide(blank_layout)
set_bg(s6)
add_header(s6, "05. TAB 2: DEVICE MONITORING", "Diagnostik Hardware Mendalam (Inverter, BESS, LVMDP, & PLC)", "Telemetri Rinci per Subsistem Perangkat Keras untuk Kebutuhan Teknisi & Engineer")

# Left Column: Features Card
left_w = Inches(5.5)
add_card(s6, Inches(0.8), Inches(2.0), left_w, Inches(4.8), title="DIAGNOSTIK SUBSISTEM HARDWARE", title_color=C_CYAN)
tb = s6.shapes.add_textbox(Inches(1.0), Inches(2.6), left_w - Inches(0.4), Inches(4.0))
tf = tb.text_frame
tf.word_wrap = True
tf.paragraphs[0].text = (
    "1. Pemantauan 4 Unit Inverter Deye 50 kW:\n"
    "   • Daya aktif total, kWh harian, & produksi lifetime MWh.\n"
    "   • Tegangan (V), Arus (A), Daya (kW) pada 4 String MPPT.\n"
    "   • Parameter 3-Fasa AC dan Suhu Heatsink IGBT semikonduktor.\n\n"
    "2. Pemantauan 4 Rak Baterai BESS 100 kWh:\n"
    "   • State of Charge (SOC %) dan Arus Baterai Netto.\n"
    "   • Tegangan Bus DC, Suhu Sel Baterai, & Kapasitas Nominal.\n"
    "   • Status interkoneksi protokol CAN-Bus BMS ke Inverter.\n\n"
    "3. Seksi Kubikel LVMDP & Power Meter PM2230:\n"
    "   • Tegangan V L-N, V L-L, Arus Fasa 1-3, Arus Netral (In).\n"
    "   • Daya Aktif (kW), Reaktif (kVAR), Semu (kVA), Cos Phi, Hz.\n\n"
    "4. Seksi Kontrol Otomasi PLC Schneider M241:\n"
    "   • Status kontaktor utama Q0.0 & Tombol Reset Trip (%MW12).\n"
    "   • Tombol cepat akses langsung WebVisu native M241."
)
for p in tf.paragraphs:
    p.font.name = "Segoe UI"
    p.font.size = Pt(10)
    p.font.color.rgb = C_TEXT_MAIN

# Right Column: Image
if os.path.exists(crop_tab2_path):
    img_card = add_card(s6, Inches(6.6), Inches(2.0), Inches(5.933), Inches(4.8))
    s6.shapes.add_picture(crop_tab2_path, Inches(6.75), Inches(2.15), width=Inches(5.633))


# ==============================================================================
# SLIDE 7: TAB 3 - TREND & DATA LOG
# ==============================================================================
s7 = prs.slides.add_slide(blank_layout)
set_bg(s7)
add_header(s7, "06. TAB 3: TREND & DATA LOG", "Visualisasi Runtun Waktu, Audit Telemetri, & Ekspor Data", "Perekaman Mandiri Terjadwal Tanpa Tergantung Browser dengan Dukungan Ekspor CSV/PDF")

# Left Column: Features Card
left_w = Inches(5.5)
add_card(s7, Inches(0.8), Inches(2.0), left_w, Inches(4.8), title="AUDIT HISTORIS & LOGGING MANDIRI", title_color=C_GREEN)
tb = s7.shapes.add_textbox(Inches(1.0), Inches(2.6), left_w - Inches(0.4), Inches(4.0))
tf = tb.text_frame
tf.word_wrap = True
tf.paragraphs[0].text = (
    "1. Trend Telemetri Multi-Sensor Interaktif:\n"
    "   • Kurva pergerakan 4 variabel kunci dalam 1 kanvas:\n"
    "     🟡 Radiasi Matahari (W/m²)\n"
    "     🟢 Daya PV Inverter (kW)\n"
    "     🔵 Daya Beban Pemukiman Warga (kW)\n"
    "     🟣 Baterai State of Charge (SOC %)\n"
    "   • Pemilih frekuensi resolusi: 5 Detik, 1 Menit, 10 Menit.\n\n"
    "2. Data Log Telemetri Terstruktur:\n"
    "   • Tabel riwayat numerik: Waktu, Radiasi, String PV, Inverter, Baterai, Suhu, Beban, SOC, dan Performance Ratio (PR %).\n"
    "   • Fitur Ekspor 1-Klik: Unduh CSV (Excel) & Unduh PDF.\n\n"
    "3. Background Hardware Logging Daemon:\n"
    "   • Worker thread di backend Python/Executable berjalan 24/7.\n"
    "   • Menjamin data telemetri tetap terekam meski browser ditutup."
)
for p in tf.paragraphs:
    p.font.name = "Segoe UI"
    p.font.size = Pt(10)
    p.font.color.rgb = C_TEXT_MAIN

# Right Column: Image
if os.path.exists(crop_tab3_path):
    img_card = add_card(s7, Inches(6.6), Inches(2.0), Inches(5.933), Inches(4.8))
    s7.shapes.add_picture(crop_tab3_path, Inches(6.75), Inches(2.2), width=Inches(5.633))


# ==============================================================================
# SLIDE 8: TAB 4 - KONFIGURASI AREA & REPLIKASI
# ==============================================================================
s8 = prs.slides.add_slide(blank_layout)
set_bg(s8)
add_header(s8, "07. TAB 4: KONFIGURASI AREA", "Wizard Replikasi 7 Wilayah 3T & Manajemen Keamanan RBAC", "Otomasi Setup Site 1-Klik, Editor Konfigurasi JSON, & Pengujian Koneksi Jaringan")

# Left Column: Features Card
left_w = Inches(5.5)
add_card(s8, Inches(0.8), Inches(2.0), left_w, Inches(4.8), title="MANAJEMEN SITE & KEAMANAN RBAC", title_color=C_BLUE)
tb = s8.shapes.add_textbox(Inches(1.0), Inches(2.6), left_w - Inches(0.4), Inches(4.0))
tf = tb.text_frame
tf.word_wrap = True
tf.paragraphs[0].text = (
    "1. Wizard Replikasi Wilayah 3T (1-Klik):\n"
    "   • Memungkinkan teknisi mengalihkan seluruh identitas site hanya dengan memilih nama desa.\n"
    "   • Otomatis sinkronisasi IP Inverter, IP PLC, kuota harian desa, koordinat GPS, & topik MQTT.\n\n"
    "2. Manajemen Hak Akses RBAC Berjenjang:\n"
    "   • Operator Lapangan: Akses baca saja di Tab Kontrol.\n"
    "   • Supervisor Site: Akses kontrol beban & ekspor laporan.\n"
    "   • Lead Engineer: Akses penuh modifikasi konfigurasi.\n\n"
    "3. Live Config JSON & Alat Uji Jaringan:\n"
    "   • Editor sintaks interaktif dengan fitur Hot-Reload tanpa restart.\n"
    "   • Tombol Uji PING Hardware untuk verifikasi koneksi fisik LAN ke Inverter (10.10.10.6) dan PLC (10.10.10.4)."
)
for p in tf.paragraphs:
    p.font.name = "Segoe UI"
    p.font.size = Pt(10)
    p.font.color.rgb = C_TEXT_MAIN

# Right Column: Image
if os.path.exists(crop_tab4_path):
    img_card = add_card(s8, Inches(6.6), Inches(2.0), Inches(5.933), Inches(4.8))
    s8.shapes.add_picture(crop_tab4_path, Inches(7.5), Inches(2.1), height=Inches(4.6))


# ==============================================================================
# SLIDE 9: KEUNGGULAN RELIABILITAS 3T
# ==============================================================================
s9 = prs.slides.add_slide(blank_layout)
set_bg(s9)
add_header(s9, "08. RELIABILITAS & KEAMANAN", "Fitur Ketahanan Khusus Pengoperasian di Wilayah 3T", "Arsitektur Tangguh untuk Menjamin Kelangsungan Operasional Pembangkit 24 Jam")

col_w = Inches(5.7)
c_h = Inches(2.25)

# Box 1: Standalone Native Binary
add_card(s9, Inches(0.8), Inches(2.0), col_w, c_h, title="1. STANDALONE NATIVE BINARY (EXE)", title_color=C_CYAN)
tb = s9.shapes.add_textbox(Inches(1.0), Inches(2.55), col_w - Inches(0.4), Inches(1.5))
tf = tb.text_frame
tf.word_wrap = True
tf.paragraphs[0].text = "• Seluruh engine backend dikompilasi ke binary native Windows (SSC_Dashboard.exe).\n• 100% Bebas Dependensi: Tidak memerlukan instalasi Python, compiler, atau Node.js di PC klien.\n• Portabel & siap dijalankan di sembarang laptop/PC lapangan."
for p in tf.paragraphs:
    p.font.name = "Segoe UI"
    p.font.size = Pt(10.5)
    p.font.color.rgb = C_TEXT_MAIN

# Box 2: Proteksi Anti-Inspect
add_card(s9, Inches(6.833), Inches(2.0), col_w, c_h, title="2. PROTEKSI KEAMANAN KLIEN", title_color=C_AMBER)
tb = s9.shapes.add_textbox(Inches(7.033), Inches(2.55), col_w - Inches(0.4), Inches(1.5))
tf = tb.text_frame
tf.word_wrap = True
tf.paragraphs[0].text = "• Penguncian tombol F12 dan pintasan Developer Tools (Ctrl+Shift+I/J/C) untuk mencegah inspeksi kode.\n• Klik kanan dinonaktifkan pada antarmuka web.\n• Logika JavaScript (app.js) diobfuskasi dengan enkripsi array string hex untuk melindungi hak cipta."
for p in tf.paragraphs:
    p.font.name = "Segoe UI"
    p.font.size = Pt(10.5)
    p.font.color.rgb = C_TEXT_MAIN

# Box 3: Auto-Recovery Fault Tolerance
add_card(s9, Inches(0.8), Inches(4.55), col_w, c_h, title="3. AUTO-RECOVERY & FAULT TOLERANCE", title_color=C_GREEN)
tb = s9.shapes.add_textbox(Inches(1.0), Inches(5.1), col_w - Inches(0.4), Inches(1.5))
tf = tb.text_frame
tf.word_wrap = True
tf.paragraphs[0].text = "• Jika kabel sensor cuaca atau inverter terlepas, sistem otomatis menampilkan safe fallback tanpa menyebabkan dashboard freeze/crash.\n• Background worker thread otomatis mencoba koneksi ulang (reconnect loop) berkala ke port RS-485 dan TCP."
for p in tf.paragraphs:
    p.font.name = "Segoe UI"
    p.font.size = Pt(10.5)
    p.font.color.rgb = C_TEXT_MAIN

# Box 4: Operasional 1-Klik
add_card(s9, Inches(6.833), Inches(4.55), col_w, c_h, title="4. OPERASIONAL 1-KLIK RAMAH AWAM", title_color=C_BLUE)
tb = s9.shapes.add_textbox(Inches(7.033), Inches(5.1), col_w - Inches(0.4), Inches(1.5))
tf = tb.text_frame
tf.word_wrap = True
tf.paragraphs[0].text = "• Dilengkapi berkas otomatisasi batch Windows:\n  - 1_KLIK_MULAI_DASHBOARD.bat (Otomatis start server & browser)\n  - 2_SETUP_WILAYAH_BROWSER.bat (Wizard pemandu ganti wilayah)\n  - 3_CEK_KONEKSI_DEVICE.bat (Diagnostik otomatis ping hardware)\n• Sangat mudah digunakan oleh operator lokal desa."
for p in tf.paragraphs:
    p.font.name = "Segoe UI"
    p.font.size = Pt(10.5)
    p.font.color.rgb = C_TEXT_MAIN


# ==============================================================================
# SLIDE 10: KESIMPULAN & PENUTUP
# ==============================================================================
s10 = prs.slides.add_slide(blank_layout)
set_bg(s10)
add_header(s10, "09. KESIMPULAN", "Nilai Tambah & Dampak Nyata Penerapan SCADA PLTS 3T", "Transformasi Digital Energi Bersih untuk Wilayah Terluar & Perbatasan Indonesia")

col_w = Inches(3.64)
c_top = Inches(2.0)
c_h = Inches(3.4)

# Card 1: Efisiensi & Kontinuitas
add_card(s10, Inches(0.8), c_top, card_w, c_h, title="KEANDALAN ENERGI 24 JAM", title_color=C_CYAN)
tb = s10.shapes.add_textbox(Inches(1.0), c_top + Inches(0.6), card_w - Inches(0.4), c_h - Inches(0.8))
tf = tb.text_frame
tf.word_wrap = True
tf.paragraphs[0].text = "• Memastikan pasokan listrik pemukiman warga desa 3T berjalan stabil dan kontinu.\n• Visualisasi neraca energi harian membantu operator mengantisipasi defisit daya sebelum baterai habis di malam hari."
for p in tf.paragraphs:
    p.font.name = "Segoe UI"
    p.font.size = Pt(11)
    p.font.color.rgb = C_TEXT_MAIN

# Card 2: Standar Industri Terpadu
add_card(s10, Inches(4.84), c_top, card_w, c_h, title="STANDAR SCADA TINGGI", title_color=C_AMBER)
tb = s10.shapes.add_textbox(Inches(5.04), c_top + Inches(0.6), card_w - Inches(0.4), c_h - Inches(0.8))
tf = tb.text_frame
tf.word_wrap = True
tf.paragraphs[0].text = "• Menggabungkan kontrol proteksi PLC Schneider M241, konversi daya Inverter Deye, pemantauan BESS LiFePO4, dan stasiun cuaca dalam satu kesatuan sistem SCADA terstandarisasi industri."
for p in tf.paragraphs:
    p.font.name = "Segoe UI"
    p.font.size = Pt(11)
    p.font.color.rgb = C_TEXT_MAIN

# Card 3: Kemudahan Replikasi
add_card(s10, Inches(8.88), c_top, card_w, c_h, title="SIAP REPLIKASI NASIONAL", title_color=C_GREEN)
tb = s10.shapes.add_textbox(Inches(9.08), c_top + Inches(0.6), card_w - Inches(0.4), c_h - Inches(0.8))
tf = tb.text_frame
tf.word_wrap = True
tf.paragraphs[0].text = "• Telah siap beroperasi di 7 wilayah 3T secara terstandarisasi dan dapat dengan mudah diadopsi untuk proyek PLTS skala menengah di berbagai pulau terluar lainnya di Indonesia."
for p in tf.paragraphs:
    p.font.name = "Segoe UI"
    p.font.size = Pt(11)
    p.font.color.rgb = C_TEXT_MAIN

# Contact / Q&A Box Bottom
qa_card = add_card(s10, Inches(0.8), Inches(5.65), Inches(11.72), Inches(1.2))
tb_qa = s10.shapes.add_textbox(Inches(1.0), Inches(5.8), Inches(11.32), Inches(0.9))
tf_qa = tb_qa.text_frame
tf_qa.word_wrap = True
p_qa1 = tf_qa.paragraphs[0]
p_qa1.text = "TERIMA KASIH • SESI TANYA & JAWAB (Q & A)"
p_qa1.font.name = "Segoe UI"
p_qa1.font.size = Pt(16)
p_qa1.font.bold = True
p_qa1.font.color.rgb = C_CYAN
p_qa1.alignment = PP_ALIGN.CENTER

p_qa2 = tf_qa.add_paragraph()
p_qa2.text = "PT. Surya Semesta Cemerlang (SSC) • PT. Tri Mitra Otomasi (TMO) • Konsultasi & Dukungan Teknis Sistem PLTS 3T"
p_qa2.font.name = "Segoe UI"
p_qa2.font.size = Pt(11)
p_qa2.font.color.rgb = C_TEXT_MUTED
p_qa2.alignment = PP_ALIGN.CENTER

# Simpan Presentasi
out_main = os.path.join(ROOT_DIR, "PRESENTASI_SCADA_PLTS_HYBRID_200kWp.pptx")
prs.save(out_main)
print(f"[OK] File presentasi berhasil disimpan di: {out_main}")

# Salin ke APP_PLTS dan 05_Referensi_dan_Manual jika folder ada
ref1 = os.path.join(ROOT_DIR, "APP_PLTS", "REFERENSI DAN MANUAL", "PRESENTASI_SCADA_PLTS_HYBRID_200kWp.pptx")
if os.path.exists(os.path.dirname(ref1)):
    prs.save(ref1)
    print(f"[OK] Salinan disimpan di APP_PLTS: {ref1}")

ref2 = os.path.abspath(os.path.join(ROOT_DIR, "..", "..", "05_Referensi_dan_Manual", "PRESENTASI_SCADA_PLTS_HYBRID_200kWp.pptx"))
if os.path.exists(os.path.dirname(ref2)):
    prs.save(ref2)
    print(f"[OK] Salinan disimpan di Referensi dan Manual: {ref2}")
