#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
=============================================================================
ALAT UJI REAL-TIME: PYRANOMETER & WEATHER STATION WP-2S (MODBUS RTU)
Port: COM3 (USB RS485 CH340) | Baud: 9600 8N1 | Slave ID: 1
=============================================================================
"""

import sys
import time
import struct

if sys.platform == "win32":
    try:
        sys.stdout.reconfigure(encoding='utf-8', errors='replace')
    except Exception:
        pass

try:
    import serial
except ImportError:
    print("[ERROR] Library 'pyserial' belum terpasang. Jalankan: pip install pyserial")
    sys.exit(1)

def crc16(data: bytes) -> bytes:
    crc = 0xFFFF
    for pos in data:
        crc ^= pos
        for _ in range(8):
            if (crc & 1) != 0:
                crc = (crc >> 1) ^ 0xA001
            else:
                crc >>= 1
    return struct.pack('<H', crc)

def get_wind_compass(deg):
    dirs = ['Utara (N)', 'Timur Laut (NE)', 'Timur (E)', 'Tenggara (SE)', 'Selatan (S)', 'Barat Daya (SW)', 'Barat (W)', 'Barat Laut (NW)']
    idx = round(((deg % 360) / 45.0)) % 8
    return dirs[idx]

def main():
    port = "COM3"
    baud = 9600
    slave_id = 1

    print("=" * 72)
    print("   UJI PEMBACAAN LANGSUNG SENSOR PYRANOMETER WP-2S (RS485 MODBUS RTU)")
    print("=" * 72)
    print(f" Port Komunikasi : {port}")
    print(f" Kecepatan Baud  : {baud} bps (8-N-1)")
    print(f" Modbus Slave ID : {slave_id}")
    print(" Tekan Ctrl+C untuk berhenti...")
    print("-" * 72)

    try:
        ser = serial.Serial(port, baud, timeout=0.6)
    except Exception as e:
        print(f"[GAGAL BUKA PORT] Tidak dapat membuka {port}: {e}")
        print("Pastikan adapter USB RS485 CH340 terpasang dan tidak dipakai program lain.")
        return

    counter = 0
    try:
        while True:
            counter += 1
            # Request 37 registers starting at 0x0000
            req = struct.pack('>BBHH', slave_id, 0x03, 0, 37)
            packet = req + crc16(req)

            ser.reset_input_buffer()
            ser.write(packet)
            time.sleep(0.08)
            resp = ser.read(100)

            now_str = time.strftime("%H:%M:%S")

            if resp and len(resp) >= 79: # 3 + 37*2 + 2 = 79 bytes
                recv_crc = resp[-2:]
                calc_crc = crc16(resp[:-2])
                if recv_crc == calc_crc:
                    byte_cnt = resp[2]
                    regs = [struct.unpack('>H', resp[3+i*2:3+i*2+2])[0] for i in range(byte_cnt // 2)]

                    amb_t = round(regs[0] * 0.1, 1)
                    mod_t = round(regs[1] * 0.1, 1)
                    hum = round(regs[7] * 0.1, 1) if len(regs) > 7 else 0.0
                    ghi = float(regs[14]) if len(regs) > 14 else 0.0
                    wind_dir = int(regs[21]) if len(regs) > 21 else 0
                    wind_spd = round(regs[22] * 0.1, 1) if len(regs) > 22 else 0.0
                    daily_mj = round(regs[36] * 0.001, 3) if len(regs) > 36 else 0.0

                    print(f"\n[#{counter:04d} | {now_str}] HASIL BACA SENSOR WP-2S:")
                    print(f"  * Radiasi Surya (GHI)   : {ghi:,.0f} W/m²")
                    print(f"  * Suhu Udara Ambien     : {amb_t:.1f} °C")
                    print(f"  * Suhu Modul Surya (PV) : {mod_t:.1f} °C")
                    print(f"  * Kelembaban Udara      : {hum:.1f} %RH")
                    print(f"  * Arah Angin            : {wind_dir}° ({get_wind_compass(wind_dir)})")
                    print(f"  * Kecepatan Angin       : {wind_spd:.1f} m/s")
                    print(f"  * Akumulasi Harian      : {daily_mj:.3f} MJ/m² ({(daily_mj/3.6):.3f} kWh/m²)")
                else:
                    print(f"[{now_str}] CRC Mismatch dari sensor.")
            else:
                print(f"[{now_str}] Menunggu respons sensor... (Bytes diterima: {len(resp) if resp else 0})")

            time.sleep(1.0)
    except KeyboardInterrupt:
        print("\nPengujian dihentikan oleh pengguna.")
    finally:
        ser.close()

if __name__ == "__main__":
    main()

