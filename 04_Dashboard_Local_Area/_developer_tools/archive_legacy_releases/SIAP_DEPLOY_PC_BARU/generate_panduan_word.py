import os
import docx
from docx.shared import Inches, Pt, RGBColor
from docx.enum.text import WD_ALIGN_PARAGRAPH
from docx.enum.table import WD_TABLE_ALIGNMENT, WD_ALIGN_VERTICAL
from docx.oxml import OxmlElement, parse_xml
from docx.oxml.ns import nsdecls, qn

def set_cell_background(cell, hex_color):
    """Sets the background color of a cell."""
    tcPr = cell._tc.get_or_add_tcPr()
    shd = parse_xml(f'<w:shd {nsdecls("w")} w:fill="{hex_color}"/>')
    tcPr.append(shd)

def set_cell_margins(cell, top=100, bottom=100, left=150, right=150):
    """Sets padding for a cell in dxa (1 pt = 20 dxa)."""
    tcPr = cell._tc.get_or_add_tcPr()
    tcMar = parse_xml(f'''
        <w:tcMar {nsdecls("w")}>
            <w:top w:w="{top}" w:type="dxa"/>
            <w:bottom w:w="{bottom}" w:type="dxa"/>
            <w:left w:w="{left}" w:type="dxa"/>
            <w:right w:w="{right}" w:type="dxa"/>
        </w:tcMar>
    ''')
    tcPr.append(tcMar)

def set_callout_borders(cell, border_color="0284C7", border_size="36"):
    """Sets callout border: thick on the left, none on others."""
    tcPr = cell._tc.get_or_add_tcPr()
    borders = parse_xml(f'''
        <w:tcBorders {nsdecls("w")}>
            <w:top w:val="none"/>
            <w:left w:val="single" w:sz="{border_size}" w:space="0" w:color="{border_color}"/>
            <w:bottom w:val="none"/>
            <w:right w:val="none"/>
        </w:tcBorders>
    ''')
    tcPr.append(borders)

def set_box_borders(cell, border_color="94A3B8", border_size="12", border_style="dashed"):
    """Sets dashed or solid borders around a placeholder box."""
    tcPr = cell._tc.get_or_add_tcPr()
    borders = parse_xml(f'''
        <w:tcBorders {nsdecls("w")}>
            <w:top w:val="{border_style}" w:sz="{border_size}" w:space="0" w:color="{border_color}"/>
            <w:left w:val="{border_style}" w:sz="{border_size}" w:space="0" w:color="{border_color}"/>
            <w:bottom w:val="{border_style}" w:sz="{border_size}" w:space="0" w:color="{border_color}"/>
            <w:right w:val="{border_style}" w:sz="{border_size}" w:space="0" w:color="{border_color}"/>
        </w:tcBorders>
    ''')
    tcPr.append(borders)

def set_table_borders(table, border_color="CBD5E1"):
    """Sets neat light borders on a table."""
    tblPr = table._tbl.tblPr
    borders = parse_xml(f'''
        <w:tblBorders {nsdecls("w")}>
            <w:top w:val="single" w:sz="6" w:space="0" w:color="{border_color}"/>
            <w:bottom w:val="single" w:sz="6" w:space="0" w:color="{border_color}"/>
            <w:left w:val="none"/>
            <w:right w:val="none"/>
            <w:insideH w:val="single" w:sz="4" w:space="0" w:color="{border_color}"/>
            <w:insideV w:val="none"/>
        </w:tblBorders>
    ''')
    tblPr.append(borders)

def add_callout(doc, title, text, box_type="info"):
    """Adds a stylish callout box."""
    tbl = doc.add_table(rows=1, cols=1)
    tbl.alignment = WD_TABLE_ALIGNMENT.CENTER
    cell = tbl.cell(0, 0)
    cell.width = Inches(6.5)
    
    colors = {
        "info": ("0284C7", "F0F9FF", "ℹ️"),
        "tip": ("059669", "ECFDF5", "💡"),
        "warning": ("D97706", "FFFBEB", "⚠️"),
        "danger": ("DC2626", "FEF2F2", "🚨")
    }
    b_color, bg_color, icon = colors.get(box_type, colors["info"])
    
    set_callout_borders(cell, border_color=b_color, border_size="28")
    set_cell_background(cell, bg_color)
    set_cell_margins(cell, top=140, bottom=140, left=200, right=180)
    
    p = cell.paragraphs[0]
    p.paragraph_format.space_before = Pt(0)
    p.paragraph_format.space_after = Pt(3)
    p.paragraph_format.line_spacing = 1.15
    run_t = p.add_run(f"{icon} {title}\n")
    run_t.bold = True
    run_t.font.name = "Arial"
    run_t.font.size = Pt(10.5)
    r, g, b = int(b_color[:2], 16), int(b_color[2:4], 16), int(b_color[4:], 16)
    run_t.font.color.rgb = RGBColor(r, g, b)
    
    run_b = p.add_run(text)
    run_b.font.name = "Arial"
    run_b.font.size = Pt(9.5)
    run_b.font.color.rgb = RGBColor(30, 41, 59)
    
    # Empty space after table
    doc.add_paragraph().paragraph_format.space_after = Pt(4)

def add_screenshot_placeholder(doc, caption, instruction="Tempelkan (Paste) hasil tangkapan layar / foto di kotak ini"):
    """Creates a clear box where the user can easily paste a screenshot."""
    tbl = doc.add_table(rows=1, cols=1)
    tbl.alignment = WD_TABLE_ALIGNMENT.CENTER
    cell = tbl.cell(0, 0)
    cell.width = Inches(6.5)
    
    set_box_borders(cell, border_color="94A3B8", border_size="16", border_style="dashed")
    set_cell_background(cell, "F8FAFC")
    set_cell_margins(cell, top=200, bottom=200, left=200, right=200)
    
    p = cell.paragraphs[0]
    p.alignment = WD_ALIGN_PARAGRAPH.CENTER
    p.paragraph_format.space_before = Pt(8)
    p.paragraph_format.space_after = Pt(4)
    
    r_cam = p.add_run("📷 [TEMPAT MENARUH GAMBAR / SCREENSHOT]\n")
    r_cam.bold = True
    r_cam.font.name = "Arial"
    r_cam.font.size = Pt(11)
    r_cam.font.color.rgb = RGBColor(71, 85, 105)
    
    r_cap = p.add_run(f"\"{caption}\"\n\n")
    r_cap.bold = True
    r_cap.font.name = "Arial"
    r_cap.font.size = Pt(10)
    r_cap.font.color.rgb = RGBColor(2, 132, 199)
    
    r_ins = p.add_run(f"👉 Petunjuk: {instruction}\n(Klik di dalam kotak ini lalu tekan Ctrl+V di keyboard Anda)")
    r_ins.font.name = "Arial"
    r_ins.font.size = Pt(9)
    r_ins.italic = True
    r_ins.font.color.rgb = RGBColor(148, 163, 184)
    
    doc.add_paragraph().paragraph_format.space_after = Pt(6)

def create_guide_document(output_path):
    doc = docx.Document()
    
    # Page setup: Standard A4, 1 inch (72 pt) margins
    for section in doc.sections:
        section.top_margin = Inches(1)
        section.bottom_margin = Inches(1)
        section.left_margin = Inches(1)
        section.right_margin = Inches(1)
        section.page_width = Inches(8.27)  # A4
        section.page_height = Inches(11.69)
    
    # -------------------------------------------------------------
    # COVER / HEADER JUDUL
    # -------------------------------------------------------------
    title_p = doc.add_paragraph()
    title_p.paragraph_format.space_before = Pt(0)
    title_p.paragraph_format.space_after = Pt(2)
    title_p.alignment = WD_ALIGN_PARAGRAPH.CENTER
    r_sub = title_p.add_run("BUKU PANDUAN LAPANGAN TEKNISI & OPERATOR\n")
    r_sub.font.name = "Arial"
    r_sub.font.size = Pt(10)
    r_sub.font.bold = True
    r_sub.font.color.rgb = RGBColor(14, 116, 144)
    
    r_main = title_p.add_run("PANDUAN PRAKTIS & SUPER MUDAH\nSETUP SCADA MONITORING PLTS HYBRID 3T\n")
    r_main.font.name = "Arial"
    r_main.font.size = Pt(18)
    r_main.font.bold = True
    r_main.font.color.rgb = RGBColor(15, 23, 42)
    
    r_desc = title_p.add_run("Panduan Langkah-Demi-Langkah (Bahasa Awam) untuk Deployment PC Baru, Setting Converter RS485, PLC Schneider M241, dan Auto-Start saat Listrik Padam.")
    r_desc.font.name = "Arial"
    r_desc.font.size = Pt(10)
    r_desc.italic = True
    r_desc.font.color.rgb = RGBColor(100, 116, 139)
    
    # Divider line
    div_p = doc.add_paragraph()
    div_p.paragraph_format.space_before = Pt(4)
    div_p.paragraph_format.space_after = Pt(16)
    r_div = div_p.add_run("━" * 52)
    r_div.font.color.rgb = RGBColor(226, 232, 240)
    
    # -------------------------------------------------------------
    # PENGANTAR BAHASA BAYI
    # -------------------------------------------------------------
    p_intro = doc.add_paragraph()
    p_intro.paragraph_format.space_after = Pt(8)
    p_intro.paragraph_format.line_spacing = 1.15
    r = p_intro.add_run("Halo Tim Lapangan! ")
    r.bold = True
    r.font.name = "Arial"
    r.font.size = Pt(10.5)
    r = p_intro.add_run(
        "Buku panduan ini dibuat khusus dengan bahasa yang sangat sederhana agar siapa pun—bahkan yang tidak paham komputer atau IT—bisa langsung memasang dan menyalakan sistem SCADA PLTS ini sampai berhasil 100%. "
        "Anda tidak perlu menginstal aplikasi tambahan, tidak perlu internet, dan tidak perlu mengetik kode-kode rumit. Cukup ikuti urutan langkah 1 sampai 6 di bawah ini!"
    )
    r.font.name = "Arial"
    r.font.size = Pt(10)

    add_callout(
        doc,
        "Konsep Sederhana: 'Analogi Nomor Kamar Hotel'",
        "Bayangkan kabel LAN dan Switch (DIEWU TXI181) itu seperti lorong hotel, dan setiap alat adalah penghuni kamar.\n"
        "Supaya mereka bisa saling ngobrol dan kirim data, semua alat harus berada di lorong yang sama, yaitu lorong 10.10.10.x:\n"
        "• Komputer / PC All-in-One Dashboard = Kamar 10.10.10.2 (Penerima data & Penampil layar)\n"
        "• PLC Schneider M241               = Kamar 10.10.10.4 (Pengontrol kontaktor & LVMDP)\n"
        "• Converter Modbus (Kotak Putih/Hitam) = Kamar 10.10.10.6 (Jembatan dari kabel Inverter)\n"
        "• Subnet Mask semuanya sama         = 255.255.255.0 (Gateway dikosongkan saja!)",
        "tip"
    )

    # -------------------------------------------------------------
    # TABEL DAFTAR ALAT & IP ADDRESS
    # -------------------------------------------------------------
    h1 = doc.add_paragraph()
    h1.paragraph_format.space_before = Pt(14)
    h1.paragraph_format.space_after = Pt(6)
    r = h1.add_run("1. DAFTAR PERANGKAT, NOMOR IP & PORT KOMUNIKASI")
    r.bold = True
    r.font.name = "Arial"
    r.font.size = Pt(13)
    r.font.color.rgb = RGBColor(14, 116, 144)

    tbl = doc.add_table(rows=4, cols=5)
    tbl.alignment = WD_TABLE_ALIGNMENT.CENTER
    set_table_borders(tbl)
    
    headers = ["Nama Perangkat", "Fungsi Alat", "Nomor IP", "Port", "Keterangan"]
    col_widths = [Inches(1.5), Inches(1.8), Inches(1.1), Inches(0.7), Inches(1.4)]
    
    hdr_cells = tbl.rows[0].cells
    for i, h_text in enumerate(headers):
        hdr_cells[i].width = col_widths[i]
        set_cell_background(hdr_cells[i], "0F172A")
        set_cell_margins(hdr_cells[i], top=100, bottom=100, left=100, right=100)
        p = hdr_cells[i].paragraphs[0]
        p.alignment = WD_ALIGN_PARAGRAPH.CENTER
        run = p.add_run(h_text)
        run.bold = True
        run.font.name = "Arial"
        run.font.size = Pt(9)
        run.font.color.rgb = RGBColor(255, 255, 255)

    data = [
        ("Komputer AIO (Dashboard)", "Menampilkan layar monitoring & grafik", "10.10.10.2", "8080", "Otomatis disetting oleh file program"),
        ("PLC Schneider Modicon M241", "Membaca arus, volt LVMDP & kontrol kontaktor", "10.10.10.4", "502", "Bawaan PLC Schneider (Unit ID: 1)"),
        ("Converter RS485-to-TCP (PUSR)", "Jembatan baca Inverter Deye & Sensor cuaca", "10.10.10.6", "502", "Diubah dari setelan pabrik 192.168.0.7")
    ]
    
    for row_idx, row_data in enumerate(data):
        row_cells = tbl.rows[row_idx + 1].cells
        bg_col = "FFFFFF" if row_idx % 2 == 0 else "F8FAFC"
        for c_idx, val in enumerate(row_data):
            row_cells[c_idx].width = col_widths[c_idx]
            set_cell_background(row_cells[c_idx], bg_col)
            set_cell_margins(row_cells[c_idx], top=80, bottom=80, left=90, right=90)
            p = row_cells[c_idx].paragraphs[0]
            p.paragraph_format.line_spacing = 1.15
            run = p.add_run(val)
            run.font.name = "Arial"
            run.font.size = Pt(8.5)
            if c_idx in [0, 2]:
                run.bold = True
            if c_idx in [2, 3]:
                p.alignment = WD_ALIGN_PARAGRAPH.CENTER

    doc.add_paragraph().paragraph_format.space_after = Pt(4)

    add_screenshot_placeholder(
        doc,
        "Foto / Diagram Skema Colokan Switch DIEWU TXI181 dengan PC, PLC, dan Converter",
        "Tempelkan diagram topologi atau foto fisik saat kabel LAN dicolokkan ke switch di panel gardu"
    )

    # -------------------------------------------------------------
    # LANGKAH 1: UBAH IP CONVERTER (PUSR USR-TCP232-304)
    # -------------------------------------------------------------
    h2 = doc.add_paragraph()
    h2.paragraph_format.space_before = Pt(16)
    h2.paragraph_format.space_after = Pt(6)
    r = h2.add_run("LANGKAH 1: MENGUBAH IP CONVERTER MODBUS KE 10.10.10.6")
    r.bold = True
    r.font.name = "Arial"
    r.font.size = Pt(13)
    r.font.color.rgb = RGBColor(14, 116, 144)

    add_callout(
        doc,
        "Kenapa Langkah Ini Harus Dilakukan?",
        "Saat converter (kotak PUSR USR-TCP232-304 / Waveshare) baru dibuka dari kardusnya, nomor IP pabriknya adalah 192.168.0.7. "
        "Karena nomor ini berbeda lorong dengan PLC dan PC kita, converter tidak akan tersambung. "
        "Kita hanya perlu menggantinya SATU KALI SAJA menjadi 10.10.10.6. Setelah diganti, ia akan ingat selamanya walau listrik mati!",
        "warning"
    )

    steps_conv = [
        ("1. Hubungkan Kabel LAN Sementara", "Colokkan kabel LAN dari Converter langsung ke lubang LAN laptop/PC Anda, lalu colokkan adaptor power converter ke listrik sampai lampu menyala."),
        ("2. Samakan IP Laptop Anda Sementara ke 192.168.0.200", 
         "Agar laptop bisa membuka converter:\n"
         "a. Buka Control Panel -> Network and Sharing Center -> Change adapter settings.\n"
         "b. Klik kanan pada icon 'Ethernet' -> pilih Properties.\n"
         "c. Klik dua kali pada 'Internet Protocol Version 4 (TCP/IPv4)'.\n"
         "d. Pilih 'Use the following IP address', lalu ketik:\n"
         "   • IP address : 192.168.0.200 (atau 192.168.0.100)\n"
         "   • Subnet mask: 255.255.255.0\n"
         "   • Gateway    : (Biarkan kosong)\n"
         "e. Klik tombol OK."),
        ("3. Buka Halaman Pengaturan Converter di Browser", 
         "a. Buka Google Chrome atau Microsoft Edge di komputer.\n"
         "b. Di kotak alamat atas, ketik: http://192.168.0.7 lalu tekan Enter.\n"
         "c. Jika meminta Username dan Password, ketik:\n"
         "   • Username: admin\n"
         "   • Password: admin  (atau biarkan kosong jika tanpa password)\n"
         "d. Klik tombol Log In / Masuk."),
        ("4. Ubah Pengaturan Jaringan (Network Settings)", 
         "Cari menu 'IP Configuration' / 'Network Settings', lalu ubah menjadi:\n"
         "• IP Mode / Type : Static (Bukan DHCP)\n"
         "• IP Address     : 10.10.10.6   <-- (INI SANGAT PENTING!)\n"
         "• Subnet Mask    : 255.255.255.0\n"
         "• Gateway        : 10.10.10.1   (atau biarkan kosong)"),
        ("5. Periksa Pengaturan Serial (Kabel RS-485)", 
         "Cari menu 'Port Settings' / 'Serial Port', pastikan angkanya seperti ini:\n"
         "• Baud Rate : 9600\n"
         "• Data Bits : 8\n"
         "• Parity    : None\n"
         "• Stop Bits : 1\n"
         "• Work Mode : TCP Server (atau Modbus TCP / RTU over TCP)\n"
         "• Local Port: 502"),
        ("6. Simpan & Mulai Ulang (Save & Reboot)", 
         "Klik tombol 'Save' atau 'Apply', lalu klik tombol 'Restart' / 'Reboot'. Tunggu 10 detik sampai converter selesai restart. SELESAI!")
    ]

    for title, desc in steps_conv:
        p_st = doc.add_paragraph()
        p_st.paragraph_format.space_before = Pt(4)
        p_st.paragraph_format.space_after = Pt(2)
        p_st.paragraph_format.line_spacing = 1.15
        r_t = p_st.add_run(title + "\n")
        r_t.bold = True
        r_t.font.name = "Arial"
        r_t.font.size = Pt(10.5)
        r_t.font.color.rgb = RGBColor(15, 23, 42)
        r_d = p_st.add_run(desc)
        r_d.font.name = "Arial"
        r_d.font.size = Pt(9.5)
        r_d.font.color.rgb = RGBColor(51, 65, 85)

    add_screenshot_placeholder(
        doc,
        "Tangkapan Layar Halaman Web Konfigurasi Converter USR (IP 10.10.10.6 & Port 502)",
        "Tempelkan screenshot menu web config converter setelah diisi 10.10.10.6 dan port 502"
    )

    # -------------------------------------------------------------
    # LANGKAH 2: PEMASANGAN KABEL FISIK (LAN & RS-485)
    # -------------------------------------------------------------
    h3 = doc.add_paragraph()
    h3.paragraph_format.space_before = Pt(16)
    h3.paragraph_format.space_after = Pt(6)
    r = h3.add_run("LANGKAH 2: PEMASANGAN KABEL FISIK DI PANEL GARDU")
    r.bold = True
    r.font.name = "Arial"
    r.font.size = Pt(13)
    r.font.color.rgb = RGBColor(14, 116, 144)

    p_lan = doc.add_paragraph()
    p_lan.paragraph_format.space_after = Pt(4)
    p_lan.paragraph_format.line_spacing = 1.15
    r = p_lan.add_run("A. Colokkan Kabel LAN (Kabel Internet RJ45) ke Switch DIEWU TXI181:\n")
    r.bold = True
    r.font.name = "Arial"
    r.font.size = Pt(10.5)
    r = p_lan.add_run(
        "Semua perangkat cukup dicolokkan ke Switch yang sama (bebas di lubang nomor berapa saja):\n"
        "1. Colok kabel LAN dari Komputer AIO ke Switch.\n"
        "2. Colok kabel LAN dari PLC Schneider M241 ke Switch.\n"
        "3. Colok kabel LAN dari Converter Modbus ke Switch.\n"
        "4. Colok adaptor daya Switch dan Converter ke stop kontak."
    )
    r.font.name = "Arial"
    r.font.size = Pt(9.5)

    p_rs = doc.add_paragraph()
    p_rs.paragraph_format.space_before = Pt(6)
    p_rs.paragraph_format.space_after = Pt(4)
    p_rs.paragraph_format.line_spacing = 1.15
    r = p_rs.add_run("B. Pasang Kabel Komunikasi RS-485 dari Inverter ke Converter:\n")
    r.bold = True
    r.font.name = "Arial"
    r.font.size = Pt(10.5)
    r = p_rs.add_run(
        "Pada terminal hijau di sisi Converter:\n"
        "• Terminal A (+) --> Hubungkan ke kabel RS-485 (+) Inverter Deye & Pyranometer\n"
        "• Terminal B (-) --> Hubungkan ke kabel RS-485 (-) Inverter Deye & Pyranometer\n"
        "• Terminal GND   --> Hubungkan ke kabel pelindung / Shield (opsional)"
    )
    r.font.name = "Arial"
    r.font.size = Pt(9.5)

    add_callout(
        doc,
        "Tips Ajaib Teknisi Jika Inverter Belum Terbaca:",
        "Jika lampu TX di converter berkedip tetapi lampu RX tidak berkedip, atau data inverter belum muncul di layar, "
        "KEMUNGKINAN BESAR KABEL A DAN B TERBALIK!\n"
        "Jangan panik: Cukup matikan power converter, tukar posisi kabel A dan kabel B, lalu kencangkan bautnya kembali.",
        "tip"
    )

    add_screenshot_placeholder(
        doc,
        "Foto Fisik Terminal Kabel RS-485 A(+) dan B(-) pada Converter",
        "Tempelkan foto kabel yang sudah terpasang rapi di terminal hijau converter"
    )

    # -------------------------------------------------------------
    # LANGKAH 3: DEPLOYMENT KE KOMPUTER AIO (1-KLIK)
    # -------------------------------------------------------------
    h4 = doc.add_paragraph()
    h4.paragraph_format.space_before = Pt(16)
    h4.paragraph_format.space_after = Pt(6)
    r = h4.add_run("LANGKAH 3: MEMASANG APLIKASI DI KOMPUTER GARDU (SISTEM 1-KLIK)")
    r.bold = True
    r.font.name = "Arial"
    r.font.size = Pt(13)
    r.font.color.rgb = RGBColor(14, 116, 144)

    steps_pc = [
        ("1. Salin Folder dari Flashdisk ke Drive C:",
         "a. Colokkan Flashdisk yang berisi aplikasi ke Komputer AIO Gardu.\n"
         "b. Buka 'File Explorer' (folder kuning).\n"
         "c. Copy (Salin) folder paket deploy dari flashdisk, lalu Paste (Tempel) ke dalam Drive C: komputer Anda.\n"
         "   (Contoh hasil folder di komputer: C:\\SSC_PLTS_DASHBOARD)"),
        ("2. Jalankan Program '1_KLIK_MULAI_DASHBOARD.bat'",
         "a. Buka folder yang ada di Drive C: tadi.\n"
         "b. Cari file yang bernama: 1_KLIK_MULAI_DASHBOARD.bat\n"
         "c. KLIK KANAN pada file tersebut, lalu pilih: 'Run as administrator' (Jalankan sebagai administrator).\n"
         "d. Jika muncul jendela konfirmasi Windows (User Account Control), klik 'YES'."),
        ("3. Santai dan Tunggu Sebentar (Sistem Bekerja Otomatis)",
         "Dalam hitungan detik, program secara otomatis:\n"
         "[✓] Mengatur IP Komputer Anda menjadi 10.10.10.2 (Anda tidak perlu repot setting IP manual lagi!)\n"
         "[✓] Mendaftarkan Auto-Start Windows (agar otomatis nyala saat komputer baru hidup)\n"
         "[✓] Membuatkan icon pintasan 'SSC PLTS Dashboard' di layar Desktop depan\n"
         "[✓] Membuka browser secara otomatis ke alamat http://localhost:8080")
    ]

    for title, desc in steps_pc:
        p_st = doc.add_paragraph()
        p_st.paragraph_format.space_before = Pt(4)
        p_st.paragraph_format.space_after = Pt(2)
        p_st.paragraph_format.line_spacing = 1.15
        r_t = p_st.add_run(title + "\n")
        r_t.bold = True
        r_t.font.name = "Arial"
        r_t.font.size = Pt(10.5)
        r_t.font.color.rgb = RGBColor(15, 23, 42)
        r_d = p_st.add_run(desc)
        r_d.font.name = "Arial"
        r_d.font.size = Pt(9.5)
        r_d.font.color.rgb = RGBColor(51, 65, 85)

    add_screenshot_placeholder(
        doc,
        "Tangkapan Layar Klik Kanan 'Run as administrator' pada 1_KLIK_MULAI_DASHBOARD.bat",
        "Tempelkan tangkapan layar saat file batch diklik kanan dan dipilih Run as administrator"
    )

    # -------------------------------------------------------------
    # LANGKAH 4: PILIH NAMA DESA / WILAYAH (WIZARD SETUP)
    # -------------------------------------------------------------
    h5 = doc.add_paragraph()
    h5.paragraph_format.space_before = Pt(16)
    h5.paragraph_format.space_after = Pt(6)
    r = h5.add_run("LANGKAH 4: MEMILIH NAMA DESA / WILAYAH (HANYA 1 KALI SAAT AWAL)")
    r.bold = True
    r.font.name = "Arial"
    r.font.size = Pt(13)
    r.font.color.rgb = RGBColor(14, 116, 144)

    p_wiz = doc.add_paragraph()
    p_wiz.paragraph_format.space_after = Pt(6)
    p_wiz.paragraph_format.line_spacing = 1.15
    r = p_wiz.add_run(
        "Begitu browser terbuka, Anda akan langsung disambut oleh halaman 'Wizard Setup Wilayah'. Cukup isi formulir mudah ini:\n\n"
        "1. Pilih Nama Wilayah Anda dari menu pilihan dropdown:\n"
        "   • Area 01 : Labobar (W3)      -> 160 kW, 4 Inverter\n"
        "   • Area 02 : Nurkat (W3)       -> 160 kW, 4 Inverter\n"
        "   • Area 03 : Natahabe Woja (W5)-> 150 kW, 3 Inverter\n"
        "   • Area 04 : Romnus (W3)       -> 120 kW, 3 Inverter\n"
        "   • Area 05 : Lingada (W3)      -> 120 kW, 3 Inverter\n"
        "   • Area 06 : Langaliwu (W5)    -> 140 kW, 4 Inverter\n"
        "   • Area 07 : Samparong (W5)    -> 250 kW, 5 Inverter\n"
        "   *(Hebatnya: Kapasitas kW, jumlah inverter, dan parameter PLC langsung terisi otomatis!)*\n\n"
        "2. Masukkan Nama Teknisi / Petugas yang memasang dan tentukan Password.\n"
        "3. Klik tombol hijau 'SIMPAN & TERAPKAN KONFIGURASI'.\n\n"
        "Layar utama Dashboard Monitoring SCADA akan langsung terbuka megah di hadapan Anda!"
    )
    r.font.name = "Arial"
    r.font.size = Pt(9.5)

    add_callout(
        doc,
        "CATATAN PENTING: Pengaturan Ini Aman 100% Permanen",
        "Pengaturan wilayah ini HANYA DILAKUKAN 1 KALI seumur hidup. "
        "Setelah Anda klik simpan, semua data tersimpan di dalam komputer dan TIDAK AKAN HILANG meskipun komputer dimatikan, direstart, atau listrik padam total.",
        "tip"
    )

    add_screenshot_placeholder(
        doc,
        "Tangkapan Layar Formulir Wizard Registrasi Wilayah di Browser",
        "Tempelkan screenshot saat memilih nama desa/wilayah di halaman setup.html"
    )

    # -------------------------------------------------------------
    # LANGKAH 5: CARA CEK APAKAH SEMUANYA SUDAH BERES & ONLINE
    # -------------------------------------------------------------
    h6 = doc.add_paragraph()
    h6.paragraph_format.space_before = Pt(16)
    h6.paragraph_format.space_after = Pt(6)
    r = h6.add_run("LANGKAH 5: CARA CEK APAKAH SISTEM SUDAH ONLINE (SUKSES 100%)")
    r.bold = True
    r.font.name = "Arial"
    r.font.size = Pt(13)
    r.font.color.rgb = RGBColor(14, 116, 144)

    p_diag = doc.add_paragraph()
    p_diag.paragraph_format.space_after = Pt(6)
    p_diag.paragraph_format.line_spacing = 1.15
    r = p_diag.add_run("Ada 2 cara sangat mudah untuk memastikan sistem sudah membaca data:\n")
    r.bold = True
    r.font.name = "Arial"
    r.font.size = Pt(10)

    p_d1 = doc.add_paragraph()
    p_d1.paragraph_format.space_after = Pt(4)
    p_d1.paragraph_format.line_spacing = 1.15
    r = p_d1.add_run("Cara 1: Lihat Layar Komputer (Dashboard):\n")
    r.bold = True
    r.font.name = "Arial"
    r.font.size = Pt(10)
    r = p_d1.add_run(
        "• Kotak status 'PLC Schneider & LVMDP' berwarna HIJAU (ONLINE).\n"
        "• Kotak status 'Inverter 1, 2, 3, 4' berwarna HIJAU (ONLINE).\n"
        "• Nilai Tegangan (Volt), Arus (Ampere), dan Daya (kW) bergerak aktif sesuai kondisi panel surya dan beban warga."
    )
    r.font.name = "Arial"
    r.font.size = Pt(9.5)

    p_d2 = doc.add_paragraph()
    p_d2.paragraph_format.space_after = Pt(4)
    p_d2.paragraph_format.line_spacing = 1.15
    r = p_d2.add_run("Cara 2: Lihat Lampu Indikator Fisik pada Kotak Converter:\n")
    r.bold = True
    r.font.name = "Arial"
    r.font.size = Pt(10)
    r = p_d2.add_run(
        "• Lampu POWER : Menyala stabil.\n"
        "• Lampu LINK  : Berkedip normal saat tersambung kabel LAN.\n"
        "• Lampu TX & RX: KEDUANYA BERKEDIP BERSAMAAN setiap 2-3 detik!\n"
        "  (Lampu TX artinya Komputer sedang bertanya, dan Lampu RX artinya Inverter sedang membalas data. "
        "Jika kedua lampu berkedip, artinya komunikasi 100% SEMPURNA!)"
    )
    r.font.name = "Arial"
    r.font.size = Pt(9.5)

    add_screenshot_placeholder(
        doc,
        "Tangkapan Layar Dashboard SCADA saat Semua Perangkat Berstatus HIJAU (ONLINE)",
        "Tempelkan screenshot dashboard utama saat inverter dan PLC sudah terbaca normal"
    )

    # -------------------------------------------------------------
    # LANGKAH 6: TRIK RAHASIA BIOS (PC NYALA SENDIRI SAAT LISTRIK HIDUP)
    # -------------------------------------------------------------
    h7 = doc.add_paragraph()
    h7.paragraph_format.space_before = Pt(16)
    h7.paragraph_format.space_after = Pt(6)
    r = h7.add_run("LANGKAH 6: SETTING BIOS AGAR PC NYALA SENDIRI SAAT LISTRIK HIDUP")
    r.bold = True
    r.font.name = "Arial"
    r.font.size = Pt(13)
    r.font.color.rgb = RGBColor(14, 116, 144)

    add_callout(
        doc,
        "Kenapa Ini Wajib untuk Gardu PLTS 3T?",
        "Di daerah terpencil, jika baterai habis di malam hari atau terjadi pemadaman, komputer akan mati. "
        "Saat matahari terbit kembali dan genset/inverter menyala, KITA TIDAK MAU petugas harus datang ke gardu hanya untuk memencet tombol power komputer!\n"
        "Dengan trik BIOS ini, komputer akan LANGSUNG HIDUP SENDIRI begitu colokan listriknya dialiri setrum!",
        "tip"
    )

    steps_bios = [
        ("1. Masuk ke Layar Menu BIOS", 
         "Nyalakan komputer, dan SEGERA tekan tombol DELETE (DEL) atau F2 di keyboard berkali-kali secara cepat sampai muncul layar pengaturan BIOS (biasanya layar berwarna biru, hitam, atau abu-abu)."),
        ("2. Cari Menu Pengaturan Daya (Power Management)", 
         "Gunakan tombol panah di keyboard untuk menggeser ke tab 'Advanced', 'Chipset', atau 'Power Management Setup'."),
        ("3. Cari Tulisan 'Restore on AC Power Loss'", 
         "Cari baris yang bernama salah satu dari berikut ini:\n"
         "• 'Restore on AC Power Loss'\n"
         "• 'AC Power Recovery'\n"
         "• 'State After G3'\n"
         "Ubah pilihannya dari 'Power Off' menjadi: [ POWER ON ] atau [ LAST STATE ]."),
        ("4. Simpan dan Keluar (Save & Exit)", 
         "Tekan tombol F10 di keyboard Anda, lalu pilih 'YES' atau tekan Enter.\n"
         "Komputer akan restart. Sekarang, coba cabut kabel power komputer lalu colokkan lagi—komputer akan otomatis menyala sendiri tanpa perlu dipencet tombolnya!")
    ]

    for title, desc in steps_bios:
        p_st = doc.add_paragraph()
        p_st.paragraph_format.space_before = Pt(4)
        p_st.paragraph_format.space_after = Pt(2)
        p_st.paragraph_format.line_spacing = 1.15
        r_t = p_st.add_run(title + "\n")
        r_t.bold = True
        r_t.font.name = "Arial"
        r_t.font.size = Pt(10.5)
        r_t.font.color.rgb = RGBColor(15, 23, 42)
        r_d = p_st.add_run(desc)
        r_d.font.name = "Arial"
        r_d.font.size = Pt(9.5)
        r_d.font.color.rgb = RGBColor(51, 65, 85)

    add_screenshot_placeholder(
        doc,
        "Foto Layar BIOS Menu 'Restore on AC Power Loss -> Power On'",
        "Tempelkan foto layar monitor saat mengatur menu AC Power Recovery di BIOS"
    )

    # -------------------------------------------------------------
    # PERTANYAAN SERING DITANYAKAN (FAQ & TROUBLESHOOTING)
    # -------------------------------------------------------------
    h8 = doc.add_paragraph()
    h8.paragraph_format.space_before = Pt(16)
    h8.paragraph_format.space_after = Pt(6)
    r = h8.add_run("PANDUAN DARURAT: JIKA TERJADI MASALAH DI LAPANGAN")
    r.bold = True
    r.font.name = "Arial"
    r.font.size = Pt(13)
    r.font.color.rgb = RGBColor(14, 116, 144)

    faqs = [
        ("Tanya: Jendela hitam program tertutup tidak sengaja, bagaimana cara menyalakannya lagi?",
         "Jawab: Sangat mudah! Cukup dobel-klik icon pintasan 'SSC PLTS Dashboard' yang ada di layar Desktop depan komputer Anda."),
        ("Tanya: Status PLC di layar berwarna Merah (Offline), apa yang harus dicek?",
         "Jawab:\n"
         "1. Pastikan kabel LAN dari PLC ke switch terpasang kencang (lampu colokan menyala).\n"
         "2. Pastikan PLC Schneider dalam keadaan menyala (lampu RUN warna hijau di PLC).\n"
         "3. Jalankan file '6_DIAGNOSTIK_JARINGAN.bat' untuk mengecek otomatis."),
        ("Tanya: Status Inverter berwarna Merah, padahal converter sudah menyala?",
         "Jawab:\n"
         "1. Periksa apakah kabel A(+) dan B(-) terbalik. Coba tukar kabel A dan B di converter.\n"
         "2. Pastikan switch DC dan AC pada Inverter Deye sudah di-ON-kan.\n"
         "3. Pastikan di layar LCD Inverter Deye, nomor Modbus ID sudah diset: Inverter 1 = 01, Inverter 2 = 02, Inverter 3 = 03, Inverter 4 = 04."),
        ("Tanya: Bagaimana jika converter macet atau tidak bisa dibuka websitenya?",
         "Jawab: Di badan kotak converter ada lubang kecil bertuliskan 'Reload' atau tombol 'Reset'. Colok lubang tersebut dengan klip kertas/tusuk gigi selama 5 detik sambil alat menyala untuk mengembalikan ke setelan awal pabrik (192.168.0.7).")
    ]

    for q, a in faqs:
        p_q = doc.add_paragraph()
        p_q.paragraph_format.space_before = Pt(4)
        p_q.paragraph_format.space_after = Pt(2)
        p_q.paragraph_format.line_spacing = 1.15
        r_q = p_q.add_run(q + "\n")
        r_q.bold = True
        r_q.font.name = "Arial"
        r_q.font.size = Pt(10)
        r_q.font.color.rgb = RGBColor(180, 83, 9)
        r_a = p_q.add_run(a)
        r_a.font.name = "Arial"
        r_a.font.size = Pt(9.5)
        r_a.font.color.rgb = RGBColor(51, 65, 85)

    # Footer note
    p_foot = doc.add_paragraph()
    p_foot.paragraph_format.space_before = Pt(20)
    p_foot.paragraph_format.space_after = Pt(0)
    p_foot.alignment = WD_ALIGN_PARAGRAPH.CENTER
    r_ft = p_foot.add_run("— Sistem SCADA PLTS Hybrid 3T • Siap Beroperasi 24 Jam Non-Stop —")
    r_ft.font.name = "Arial"
    r_ft.font.size = Pt(9)
    r_ft.italic = True
    r_ft.font.color.rgb = RGBColor(148, 163, 184)

    # Save document
    doc.save(output_path)
    print(f"Document successfully created at: {output_path}")

if __name__ == "__main__":
    out_dir = r"c:\Raihan\Project\SSC Panel Surya\01_RMS\04_Dashboard_Local_Area\SIAP_DEPLOY_PC_BARU"
    out_file = os.path.join(out_dir, "PANDUAN_SETUP_SCADA_PLTS_3T.docx")
    create_guide_document(out_file)

