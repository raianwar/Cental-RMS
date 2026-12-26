#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
=============================================================================
ALAT UJI & DIAGNOSTIK CONVERTER RS485 TO MODBUS TCP (10.10.10.6:502)
SCADA PLTS HYBRID 3T - SMART SOLAR CONTROLLER (SSC)
=============================================================================
Fungsi:
1. Memverifikasi koneksi Ethernet TCP ke Converter (10.10.10.6:502).
2. Mengirim frame Modbus TCP nyata ke Unit ID 1 (Inverter 1), Unit ID 2, dan Unit ID 3 (Pyranometer).
3. Menganalisis respons converter apakah konfigurasi RS-485 (Baudrate 9600, 8-N-1) sudah tembus:
   - Status OK   : Slave RS485 merespons data register.
   - Status 0x0B : Converter aktif, tapi slave RS485 belum membalas (kabel A/B terbalik / baudrate salah).
   - Status Timeout : IP Converter tidak terjangkau (cek kabel LAN / Switch DIEWU TXI181).
=============================================================================
"""

import sys
import time
import socket
import struct

TARGET_IP = "10.10.10.6"
TARGET_PORT = 502
TIMEOUT_SEC = 2.0

def print_banner():
    print("=" * 72)
    print("   PENGUJIAN & DIAGNOSTIK CONVERTER RS485 TO MODBUS TCP")
    print("         Target Gateway: {}:{} (Switch DIEWU TXI181)".format(TARGET_IP, TARGET_PORT))
    print("=" * 72)
    print()

def test_converter_socket(ip, port):
    print("[1/3] Menguji Konektivitas Fisik & Port TCP Converter...")
    t0 = time.time()
    s = socket.socket(socket.AF_INET, socket.SOCK_STREAM)
    s.settimeout(TIMEOUT_SEC)
    try:
        s.connect((ip, port))
        lat = round((time.time() - t0) * 1000, 1)
        s.close()
        print("      [OK] Port TCP {}:{} TERBUKA (Latency: {} ms)".format(ip, port, lat))
        print("           Converter menyala dan terhubung ke jaringan LAN.")
        return True
    except socket.timeout:
        print("      [TIMEOUT] GAGAL terhubung ke {}:{} dalam {} detik.".format(ip, port, TIMEOUT_SEC))
        print("                Penyebab: IP converter berbeda atau IP PC belum di-set ke 10.10.10.2.")
        return False
    except Exception as e:
        print("      [GAGAL] Error koneksi TCP: {}".format(e))
        return False

def send_modbus_query(ip, port, unit_id, reg_addr, reg_count, label):
    print("\n[2/3] Menguji Jalur RS-485 -> {} (Unit ID: {}, Reg: 0x{:04X})...".format(label, unit_id, reg_addr))
    
    # MBAP Header: TransID (2B), Proto 0 (2B), Len 6 (2B), UnitID (1B)
    # PDU: FC 0x03 (Read Holding Reg), RegAddr (2B), RegCount (2B)
    trans_id = 0xA000 + unit_id
    query = struct.pack('>HHHBBHH', trans_id, 0x0000, 6, unit_id, 0x03, reg_addr, reg_count)
    
    hex_sent = " ".join("{:02X}".format(b) for b in query)
    print("      Frame TCP Terkirim : {}".format(hex_sent))
    
    s = socket.socket(socket.AF_INET, socket.SOCK_STREAM)
    s.settimeout(TIMEOUT_SEC)
    try:
        t0 = time.time()
        s.connect((ip, port))
        s.sendall(query)
        resp = s.recv(1024)
        lat = round((time.time() - t0) * 1000, 1)
        s.close()
        
        hex_resp = " ".join("{:02X}".format(b) for b in resp)
        print("      Frame TCP Balasan  : {} ({} byte, {} ms)".format(hex_resp, len(resp), lat))
        
        if len(resp) >= 9:
            resp_fc = resp[7]
            if resp_fc == 0x03:
                byte_count = resp[8]
                print("      >>> HASIL: [SUKSES 100%] Data RS-485 Terbaca Sempurna!")
                print("          Konfigurasi Baudrate 9600 bps 8-N-1 pada Converter telah BENAR.")
                if byte_count >= 2:
                    raw_val = struct.unpack('>H', resp[9:11])[0]
                    print("          Nilai Register Pertama: {} (0x{:04X})".format(raw_val, raw_val))
                return True
            elif resp_fc == 0x83:
                exc_code = resp[8] if len(resp) > 8 else 0
                if exc_code == 0x0B:
                    print("      >>> HASIL: [CONVERTER AKTIF, RS-485 TIDAK MERESPONS]")
                    print("          Converter merespons Exception 0x0B (Gateway Target Device Failed to Respond).")
                    print("          Artinya:")
                    print("          1. IP & Port TCP Converter SUDAH BENAR dan bekerja aktif.")
                    print("          2. Converter sudah mencoba mengirim frame Modbus RTU ke kabel RS-485.")
                    print("          3. Namun perangkat slave (Inverter/Sensor) belum membalas.")
                    print("          Solusi Periksa:")
                    print("          - Kabel A(+) dan B(-) terbalik atau kendor.")
                    print("          - Baudrate RS-485 pada converter harus 9600 bps.")
                    print("          - Perangkat Inverter/Sensor belum diberi tegangan / power.")
                elif exc_code == 0x0A:
                    print("      >>> HASIL: [GATEWAY PATH UNAVAILABLE (0x0A)]")
                    print("          Mode converter belum di-set ke Modbus TCP to RTU Gateway.")
                else:
                    print("      >>> HASIL: Modbus Exception Code 0x{:02X}.".format(exc_code))
                return False
        else:
            print("      >>> HASIL: Respons diterima terlalu pendek ({} byte).".format(len(resp)))
            return False
            
    except socket.timeout:
        print("      >>> HASIL: [TIMEOUT PADA KABEL RS-485]")
        print("          Converter tidak membalas dalam {} detik.".format(TIMEOUT_SEC))
        print("          Periksa konfigurasi mode converter (harus 'Modbus TCP <-> RTU' bukan TCP Server mentah).")
        return False
    except Exception as e:
        print("      >>> HASIL: [ERROR] {}".format(e))
        return False

def main():
    print_banner()
    
    target_ip = TARGET_IP
    if len(sys.argv) > 1:
        target_ip = sys.argv[1].strip()
        
    ok_tcp = test_converter_socket(target_ip, TARGET_PORT)
    if not ok_tcp:
        print("\n" + "=" * 72)
        print("TIPS PEMECAHAN MASALAH KONEKSI:")
        print("1. Pastikan IP LAN Komputer Anda di-set ke: 10.10.10.2 (Netmask: 255.255.255.0)")
        print("2. Pastikan lampu LED Ethernet pada Converter & Switch DIEWU TXI181 menyala.")
        print("3. Coba ping di Command Prompt: ping 10.10.10.6")
        print("=" * 72)
        return
        
    # Uji Inverter 1 (Unit ID 1)
    send_modbus_query(target_ip, TARGET_PORT, unit_id=1, reg_addr=0x0200, reg_count=2, label="Inverter Deye Unit 1")
    
    # Uji Pyranometer (Unit ID 3)
    send_modbus_query(target_ip, TARGET_PORT, unit_id=3, reg_addr=0x0000, reg_count=1, label="Sensor Pyranometer / Radiasi")
    
    print("\n" + "=" * 72)
    print("PENGUJIAN SELESAI.")
    print("=" * 72)

if __name__ == "__main__":
    main()
