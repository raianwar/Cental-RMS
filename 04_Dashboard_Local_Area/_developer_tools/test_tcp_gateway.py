#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
=============================================================================
TOOL DIAGNOSTIK RS485-to-TCP GATEWAY & INVERTER DEYE SUN-50K
Mengecek koneksi jaringan dan pembacaan Modbus via Gateway TCP (PUSR TCP232-304,
USR-W610, Moxa NPort, Waveshare, dll).

PENGGUNAAN:
  python test_tcp_gateway.py [HOST] [PORT] [SLAVE_ID] [PROTO]

CONTOH:
  python test_tcp_gateway.py 192.168.1.201 502
  python test_tcp_gateway.py 192.168.1.201 502 1 rtu_over_tcp
  python test_tcp_gateway.py 192.168.1.201 502 1 modbus_tcp
=============================================================================
"""

import sys
import time
import socket
import struct
import json
import os

def calculate_crc(data: bytes) -> bytes:
    crc = 0xFFFF
    for pos in data:
        crc ^= pos
        for _ in range(8):
            if (crc & 1) != 0:
                crc = (crc >> 1) ^ 0xA001
            else:
                crc >>= 1
    return struct.pack('<H', crc)

def test_query(host: str, port: int, slave_id: int, start_reg: int, count: int, proto: str, timeout: float = 2.0):
    is_mbtcp = proto in ["modbus_tcp", "mbtcp"]
    if is_mbtcp:
        tid = int(time.time() * 1000) % 65535
        req = struct.pack('>HHHBBHH', tid, 0, 6, slave_id, 0x03, start_reg, count)
        expected_len = 9 + count * 2
    else:
        req = struct.pack('>BBHH', slave_id, 0x03, start_reg, count)
        req += calculate_crc(req)
        expected_len = 5 + count * 2

    s = socket.socket(socket.AF_INET, socket.SOCK_STREAM)
    s.settimeout(timeout)
    t0 = time.time()
    try:
        s.connect((host, port))
        connect_time = round((time.time() - t0) * 1000, 1)

        # Flush
        try:
            s.setblocking(False)
            while True:
                if not s.recv(256): break
        except Exception:
            pass
        finally:
            s.setblocking(True)
            s.settimeout(timeout)

        t_send = time.time()
        s.sendall(req)

        buf = bytearray()
        while len(buf) < expected_len and (time.time() - t_send) < timeout:
            try:
                chunk = s.recv(expected_len - len(buf))
                if not chunk: break
                buf.extend(chunk)
            except socket.timeout:
                break

        rtt = round((time.time() - t_send) * 1000, 1)
        s.close()

        if len(buf) < expected_len:
            return False, f"Response pendek ({len(buf)}/{expected_len} bytes) dalam {rtt} ms", None, connect_time

        if is_mbtcp:
            if buf[6] != slave_id or buf[7] != 0x03:
                return False, f"Modbus Exception/Mismatch (UnitID={buf[6]}, FC=0x{buf[7]:02X})", None, connect_time
            raw = buf[9:9 + count * 2]
        else:
            if calculate_crc(bytes(buf[:-2])) != bytes(buf[-2:]):
                return False, f"CRC mismatch pada RTU response ({rtt} ms)", None, connect_time
            if buf[0] != slave_id or buf[1] != 0x03:
                return False, f"Modbus Exception/Mismatch (Slave={buf[0]}, FC=0x{buf[1]:02X})", None, connect_time
            raw = buf[3:3 + count * 2]

        regs = [struct.unpack('>H', raw[i:i+2])[0] for i in range(0, len(raw), 2)]
        return True, f"Sukses ({rtt} ms)", regs, connect_time

    except Exception as e:
        try: s.close()
        except Exception: pass
        return False, str(e), None, None

def main():
    print("="*70)
    print("  SSC PLTS - TOOL DIAGNOSTIK RS485-to-TCP GATEWAY INVERTER")
    print("="*70)

    # Ambil parameter dari argv / env / config.json / default
    host = sys.argv[1] if len(sys.argv) > 1 else os.environ.get("INVERTER_GW_HOST")
    port = int(sys.argv[2]) if len(sys.argv) > 2 else int(os.environ.get("INVERTER_GW_PORT", 502))
    target_slave = int(sys.argv[3]) if len(sys.argv) > 3 else 1
    target_proto = sys.argv[4] if len(sys.argv) > 4 else os.environ.get("INVERTER_GW_PROTO", "rtu_over_tcp")

    # Jika belum diisi, coba intip dari config.json
    if not host:
        cfg_p = os.path.join(os.path.dirname(__file__), "config.json")
        if os.path.exists(cfg_p):
            try:
                with open(cfg_p, "r", encoding="utf-8") as f:
                    c = json.load(f)
                    host = c.get("hardware", {}).get("inverterGateway", {}).get("host")
                    port = int(c.get("hardware", {}).get("inverterGateway", {}).get("port", port))
            except Exception:
                pass

    if not host:
        host = "192.168.1.201"

    print(f" Target Gateway : {host}:{port}")
    print(f" Target Slave   : Inverter #{target_slave}")
    print(f" Mode Protokol  : {target_proto}")
    print("="*70)

    # 1. Tes konektivitas TCP soket dasar
    print(f"\n[1/3] Menguji koneksi TCP Socket ke {host}:{port}...")
    s = socket.socket(socket.AF_INET, socket.SOCK_STREAM)
    s.settimeout(2.5)
    t0 = time.time()
    try:
        s.connect((host, port))
        ping_ms = round((time.time() - t0) * 1000, 1)
        s.close()
        print(f"  [OK] Socket TCP berhasil terhubung dalam {ping_ms} ms!")
    except Exception as e:
        print(f"  [GAGAL] Tidak dapat terhubung ke {host}:{port}: {e}")
        print("\nSARAN:")
        print("  1. Pastikan kabel LAN gateway (PUSR TCP232-304) terpasang ke switch/router.")
        print(f"  2. Cek apakah IP gateway sudah benar (ping {host} dari terminal).")
        print("  3. Pastikan port TCP pada software konfigurasi PUSR diatur ke 502 (TCP Server).")
        return

    # 2. Auto-detect mode gateway (rtu_over_tcp vs modbus_tcp)
    print(f"\n[2/3] Menguji protokol gateway pada Inverter Slave #{target_slave}...")
    
    # Tes RTU over TCP (transparent)
    ok_rtu, msg_rtu, regs_rtu, _ = test_query(host, port, target_slave, 580, 10, "rtu_over_tcp", timeout=2.0)
    print(f"  - Mode 'rtu_over_tcp' (Transparent) : {'BERHASIL' if ok_rtu else 'TIDAK'} -> {msg_rtu}")

    # Tes Modbus TCP (MBAP header)
    ok_tcp, msg_tcp, regs_tcp, _ = test_query(host, port, target_slave, 580, 10, "modbus_tcp", timeout=2.0)
    print(f"  - Mode 'modbus_tcp'   (MBAP Header)  : {'BERHASIL' if ok_tcp else 'TIDAK'} -> {msg_tcp}")

    detected_proto = None
    if ok_rtu:
        detected_proto = "rtu_over_tcp"
        print(f"\n  => Protokol yang COCOK: 'rtu_over_tcp' (Mode Serial Device Server Transparan)")
    elif ok_tcp:
        detected_proto = "modbus_tcp"
        print(f"\n  => Protokol yang COCOK: 'modbus_tcp' (Mode Modbus Gateway Conversion)")
    else:
        print(f"\n  => [PERINGATAN] Gateway TCP merespons tapi Inverter #{target_slave} belum menjawab.")
        print("     Kemungkinan penyebab:")
        print("     1. Kabel RS-485 A/B terbalik pada terminal gateway.")
        print("     2. Baud rate pada PUSR TCP232-304 belum diatur ke 9600 bps (8-N-1).")
        print(f"     3. Slave ID inverter bukan {target_slave} (coba ID 1, 2, 3, atau 4).")
        print("     4. Inverter Deye dalam kondisi OFF / belum menyala.")
        return

    # 3. Baca telemetri lengkap inverter 1..4
    print(f"\n[3/3] Membaca data inverter 1..4 menggunakan mode '{detected_proto}'...")
    print("-" * 70)
    for s_id in [1, 2, 3, 4]:
        ok, msg, regs, _ = test_query(host, port, s_id, 580, 58, detected_proto, timeout=1.5)
        if ok and regs and len(regs) >= 57:
            # Decode register
            inv_p = struct.unpack('>h', struct.pack('>H', regs[56]))[0]
            batt_v = round(regs[7] * 0.1, 1)
            batt_soc = regs[8]
            grid_v1 = round(regs[18] * 0.1, 1)
            print(f"  Inverter #{s_id}: [ONLINE] Daya: {inv_p} W | Baterai: {batt_soc}% ({batt_v} V) | Tegangan Grid: {grid_v1} V")
        else:
            print(f"  Inverter #{s_id}: [OFFLINE / TIDAK MERESPONS] ({msg})")

    print("\n" + "="*70)
    print(" KESIMPULAN KONFIGURASI:")
    print(f" Untuk menjalankan dashboard dengan gateway ini, set environment variable:")
    print(f"   set INVERTER_GW_HOST={host}")
    print(f"   set INVERTER_GW_PORT={port}")
    print(f"   set INVERTER_GW_PROTO={detected_proto}")
    print(f" atau tambahkan di file .env:")
    print(f"   INVERTER_GW_HOST={host}")
    print(f"   INVERTER_GW_PORT={port}")
    print(f"   INVERTER_GW_PROTO={detected_proto}")
    print("="*70)

if __name__ == "__main__":
    main()
