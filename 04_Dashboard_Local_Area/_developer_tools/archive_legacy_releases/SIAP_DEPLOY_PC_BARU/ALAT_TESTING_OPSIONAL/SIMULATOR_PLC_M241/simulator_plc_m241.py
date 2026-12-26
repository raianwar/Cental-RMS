#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
=============================================================================
SIMULATOR MODBUS TCP PLC SCHNEIDER MODICON M241
Local Area SCADA PLTS Hybrid 3T - LVMDP & Line Contactor Simulator
=============================================================================
Menyimulasikan PLC Schneider Modicon M241 (10.10.10.4:502 / localhost:502):
1. Menjawab Modbus FC 0x01 (Coil 4 - %QX0.4 Status Kontaktor Fisik Warga)
2. Menjawab Modbus FC 0x03 (Holding Registers 0..51 - Data Power Meter PM2230 LVMDP)
3. Menerima Modbus FC 0x06 (Write Kontaktor %MW10 / %MW26 / %MW28 / %MW0)
=============================================================================
"""

import sys
import os
import time
import math
import struct
import socket
import select
import threading

PLC_PORT = int(os.environ.get("PLC_PORT", "502"))
PLC_HOST = os.environ.get("PLC_BIND_HOST", "0.0.0.0")

class SchneiderM241Simulator:
    def __init__(self, host=PLC_HOST, port=PLC_PORT):
        self.host = host
        self.port = port
        self.running = True
        self.contactor_closed = True  # Default: Kontaktor ON / CLOSED
        self.base_load_kw = 24.35     # Beban normal ~24 kW
        self.today_kwh = 245.50       # Akumulasi kWh hari ini
        self.quota_limit = 850.0      # Batas kuota energi harian (kWh)
        self.regs = [0] * 100
        self.lock = threading.Lock()
        self.sock = None

    def float_to_m241(self, val: float) -> list[int]:
        """Konversi Float32 ke Schneider M241 Little-Endian Word Swap (CD AB)."""
        buf = struct.pack('>f', float(val))
        wA, wB = struct.unpack('>HH', buf)
        return [wB, wA]

    def update_measurements(self):
        """Memperbarui nilai-nilai listrik LVMDP secara realistis."""
        t = time.time()
        v1 = 230.2 + (math.sin(t / 4.0) * 0.7)
        v2 = 229.8 + (math.cos(t / 5.0) * 0.6)
        v3 = 230.5 + (math.sin(t / 6.0) * 0.8)
        freq = 50.0 + (math.sin(t / 8.0) * 0.04)

        with self.lock:
            if self.contactor_closed:
                p_kw = max(0.1, self.base_load_kw + (math.sin(t / 3.5) * 0.4))
                pf = 0.98
                i1 = (p_kw * 1000.0) / (3.0 * v1 * pf) * 1.01
                i2 = (p_kw * 1000.0) / (3.0 * v2 * pf) * 0.99
                i3 = (p_kw * 1000.0) / (3.0 * v3 * pf) * 1.00
                self.today_kwh += (p_kw / 3600.0) # Bertambah per detik
            else:
                p_kw = 0.0
                pf = 0.0
                i1 = i2 = i3 = 0.0

            # Susun register Modbus M241
            # %MD0 (Reg 0-1): Cumulative kWh
            w_cum = self.float_to_m241(15420.0 + self.today_kwh)
            self.regs[0], self.regs[1] = w_cum[0], w_cum[1]

            # %MD2 (Reg 2-3): Today kWh
            w_today = self.float_to_m241(self.today_kwh)
            self.regs[2], self.regs[3] = w_today[0], w_today[1]

            # Kontaktor Command Word & Quota
            self.regs[10] = 1 if self.contactor_closed else 0
            self.regs[11] = int(self.today_kwh)
            self.regs[12] = int(self.quota_limit)

            # Tegangan 3-Fasa %MD8, %MD10, %MD12 (Reg 16, 20, 24)
            w_v1 = self.float_to_m241(v1)
            w_v2 = self.float_to_m241(v2)
            w_v3 = self.float_to_m241(v3)
            self.regs[16], self.regs[17] = w_v1[0], w_v1[1]
            self.regs[20], self.regs[21] = w_v2[0], w_v2[1]
            self.regs[24], self.regs[25] = w_v3[0], w_v3[1]

            # Status Kontaktor Memory M241 %MW26
            self.regs[26] = 1 if self.contactor_closed else 0

            # Arus 3-Fasa %MD14, %MD16, %MD18 (Reg 28, 32, 36)
            w_i1 = self.float_to_m241(i1)
            w_i2 = self.float_to_m241(i2)
            w_i3 = self.float_to_m241(i3)
            self.regs[28], self.regs[29] = w_i1[0], w_i1[1]
            self.regs[32], self.regs[33] = w_i2[0], w_i2[1]
            self.regs[36], self.regs[37] = w_i3[0], w_i3[1]

            # Frekuensi %MD20 (Reg 40)
            w_f = self.float_to_m241(freq)
            self.regs[40], self.regs[41] = w_f[0], w_f[1]

            # Daya Aktif kW %MD22 (Reg 44)
            w_p = self.float_to_m241(p_kw)
            self.regs[44], self.regs[45] = w_p[0], w_p[1]

            # Faktor Daya %MD24 (Reg 48)
            w_pf = self.float_to_m241(pf)
            self.regs[48], self.regs[49] = w_pf[0], w_pf[1]

            return v1, i1, p_kw, freq, pf, self.today_kwh

    def handle_client(self, client: socket.socket, addr):
        while self.running:
            try:
                data = client.recv(1024)
                if not data or len(data) < 8:
                    break

                tid, proto, length, uid = struct.unpack('>HHHB', data[:7])
                fc = data[7]

                if fc == 0x01:  # Read Coils
                    start, qty = struct.unpack('>HH', data[8:12])
                    byte_cnt = (qty + 7) // 8
                    with self.lock:
                        # Coil 4 (%QX0.4) adalah bit 4
                        b_val = (1 << 4) if self.contactor_closed else 0
                    pdu = struct.pack('>BBB', 0x01, byte_cnt, b_val)
                    adu = struct.pack('>HHHB', tid, 0, len(pdu) + 1, uid) + pdu
                    client.sendall(adu)

                elif fc == 0x03:  # Read Holding Registers
                    start, qty = struct.unpack('>HH', data[8:12])
                    byte_cnt = qty * 2
                    with self.lock:
                        raw_regs = b''.join(
                            struct.pack('>H', self.regs[start + i] if (start + i) < len(self.regs) else 0)
                            for i in range(qty)
                        )
                    pdu = struct.pack('>BB', 0x03, byte_cnt) + raw_regs
                    adu = struct.pack('>HHHB', tid, 0, len(pdu) + 1, uid) + pdu
                    client.sendall(adu)

                elif fc == 0x06:  # Write Single Register
                    addr, val = struct.unpack('>HH', data[8:12])
                    with self.lock:
                        if addr < len(self.regs):
                            self.regs[addr] = val
                        if addr in [10, 26, 0, 28]:
                            self.contactor_closed = bool(val)
                            state_str = "CLOSED (ON)" if val else "OPEN (OFF)"
                            print(f"\n  [SCADA WRITE DETECTED] Kontaktor Warga diubah ke: {state_str} (Reg %MW{addr}={val})")
                    pdu = struct.pack('>BHH', 0x06, addr, val)
                    adu = struct.pack('>HHHB', tid, 0, len(pdu) + 1, uid) + pdu
                    client.sendall(adu)

                elif fc == 0x10:  # Write Multiple Registers
                    start, qty, byte_cnt = struct.unpack('>HHB', data[8:13])
                    vals = [struct.unpack('>H', data[13+i*2:13+i*2+2])[0] for i in range(qty)]
                    with self.lock:
                        for i, v in enumerate(vals):
                            if (start + i) < len(self.regs):
                                self.regs[start + i] = v
                    pdu = struct.pack('>BHH', 0x10, start, qty)
                    adu = struct.pack('>HHHB', tid, 0, len(pdu) + 1, uid) + pdu
                    client.sendall(adu)

            except Exception:
                break
        client.close()

    def start(self):
        try:
            self.sock = socket.socket(socket.AF_INET, socket.SOCK_STREAM)
            self.sock.setsockopt(socket.SOL_SOCKET, socket.SO_REUSEADDR, 1)
            self.sock.bind((self.host, self.port))
            self.sock.listen(10)
        except PermissionError:
            print(f"[ERROR] Port {self.port} membutuhkan hak akses Administrator!")
            print("Jalankan terminal cmd/powershell sebagai 'Run as Administrator'.")
            sys.exit(1)
        except OSError as e:
            print(f"[ERROR] Tidak dapat mengikat port {self.port}: {e}")
            print(f"Periksa apakah ada proses lain (misal Node-RED atau SCADA lama) yang menggunakan port {self.port}.")
            sys.exit(1)

        print("=" * 70)
        print(" SIMULATOR MODBUS TCP - PLC SCHNEIDER MODICON M241 (LVMDP)")
        print("=" * 70)
        print(f" Listening IP : {self.host}:{self.port} (Modbus TCP)")
        print(f" Unit ID      : 1")
        print(f" Emulasi Data : LVMDP Panel (PM2230) + Kontaktor Warga Q4 (%QX0.4)")
        print("=" * 70)
        print(" PETUNJUK TOMBOL UJI KONSOL (Ketik huruf lalu tekan Enter):")
        print("   [c] : Toggle Kontaktor ON / OFF (Trip)")
        print("   [1] : Atur Beban Ringan (10 kW)")
        print("   [2] : Atur Beban Normal (24.35 kW)")
        print("   [3] : Atur Beban Puncak (50 kW)")
        print("   [r] : Reset kWh Warga Hari Ini ke 100 kWh")
        print("   [q] : Hentikan Simulator")
        print("=" * 70)

        # Worker listener socket
        def _accept_loop():
            while self.running:
                try:
                    client, addr = self.sock.accept()
                    t = threading.Thread(target=self.handle_client, args=(client, addr), daemon=True)
                    t.start()
                except Exception:
                    break

        threading.Thread(target=_accept_loop, daemon=True).start()

        # Worker telemetri update & display
        def _measurement_loop():
            while self.running:
                v, i, p, f, pf, kwh = self.update_measurements()
                c_str = "CLOSED (ON) " if self.contactor_closed else "OPEN (TRIP) "
                status_line = (
                    f"\r [M241 LIVE] Kontaktor: {c_str} | "
                    f"Daya: {p:5.2f} kW | Arus: {i:5.1f} A | Tegangan: {v:5.1f} V | "
                    f"kWh: {kwh:7.2f} "
                )
                sys.stdout.write(status_line)
                sys.stdout.flush()
                time.sleep(1.0)

        threading.Thread(target=_measurement_loop, daemon=True).start()

        # Keyboard interaction loop
        try:
            while self.running:
                cmd = sys.stdin.readline().strip().lower()
                if cmd == 'c':
                    with self.lock:
                        self.contactor_closed = not self.contactor_closed
                        st = "CLOSED (ON)" if self.contactor_closed else "OPEN (OFF / TRIP)"
                        print(f"\n>>> [MANUAL] Status Kontaktor diubah ke: {st}")
                elif cmd == '1':
                    with self.lock:
                        self.base_load_kw = 10.0
                        print(f"\n>>> [MANUAL] Beban disetel ke: 10 kW (Beban Ringan)")
                elif cmd == '2':
                    with self.lock:
                        self.base_load_kw = 24.35
                        print(f"\n>>> [MANUAL] Beban disetel ke: 24.35 kW (Beban Normal)")
                elif cmd == '3':
                    with self.lock:
                        self.base_load_kw = 50.0
                        print(f"\n>>> [MANUAL] Beban disetel ke: 50 kW (Beban Puncak)")
                elif cmd == 'r':
                    with self.lock:
                        self.today_kwh = 100.0
                        print(f"\n>>> [MANUAL] Akumulasi kWh hari ini direset ke: 100.0 kWh")
                elif cmd == 'q':
                    print("\n[*] Menghentikan Simulator PLC...")
                    self.running = False
                    break
        except KeyboardInterrupt:
            print("\n[*] Menghentikan Simulator PLC...")
            self.running = False
        finally:
            if self.sock:
                self.sock.close()

if __name__ == "__main__":
    sim = SchneiderM241Simulator()
    sim.start()
