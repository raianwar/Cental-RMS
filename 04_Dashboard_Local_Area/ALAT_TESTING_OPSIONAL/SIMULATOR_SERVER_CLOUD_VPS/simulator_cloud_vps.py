#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
=============================================================================
SIMULATOR SERVER CLOUD VPS JAKARTA (RECEIVER TELEMETRI MQTT & REMOTE CONTROL)
Local Area SCADA & Remote Monitoring System (RMS) PLTS Hybrid 3T
=============================================================================
Simulator ini bertindak sebagai Server Cloud VPS Jakarta untuk menguji:
1. Penerimaan data telemetri real-time dari AIO PC (Uplink).
2. Verifikasi seluruh parameter (Inverter, Baterai, LVMDP, PLC, Sensor).
3. Pengujian Remote Control Kontaktor Beban Q0.0 dari Jakarta ke AIO PC (Downlink).
4. Otomatis:
   - Jika broker lokal (seperti Mosquitto) aktif: otomatis terhubung sebagai Viewer Console.
   - Jika belum ada broker: otomatis mengaktifkan server socket MQTT mandiri di port 1883.
=============================================================================
"""

import sys
import os
import time
import json
import socket
import struct
import threading
from datetime import datetime

# Windows console encoding safeguard
if sys.platform == "win32":
    try:
        sys.stdout.reconfigure(encoding='utf-8', errors='replace')
        sys.stderr.reconfigure(encoding='utf-8', errors='replace')
    except Exception:
        pass

MQTT_PORT = int(os.environ.get("MQTT_SIM_PORT", "1883"))
BIND_HOST = os.environ.get("MQTT_BIND_HOST", "0.0.0.0")

class CloudVpsSimulator:
    def __init__(self, host=BIND_HOST, port=MQTT_PORT):
        self.host = host
        self.port = port
        self.running = True
        self.packet_count = 0
        self.clients = []
        self.lock = threading.Lock()
        self.sock = None
        self.target_control_topic = "ssc/w3/labobar/control"
        self.mode = "server" # "server" atau "client"
        self.mqtt_client = None

    def display_telemetry(self, topic, payload_str):
        self.packet_count += 1
        try:
            data = json.loads(payload_str)
        except Exception:
            print(f"[{datetime.now().strftime('%H:%M:%S')}] [RAW MQTT] Topik: {topic} | Data: {payload_str[:80]}...")
            return

        now_str = datetime.now().strftime("%Y-%m-%d %H:%M:%S")
        site = data.get("site", {})
        site_name = site.get("areaName") or data.get("areaName") or site.get("areaId") or data.get("areaId") or "Area 3T"
        site_cap = site.get("capacityKw") or data.get("capacityKw") or 40.0

        # Summary & Raw Data Extraction
        summary = data.get("summary", {})
        pv_kw = summary.get("totalPvKw") if summary.get("totalPvKw") is not None else summary.get("pvPowerKw", 0.0)
        inv_kw = summary.get("totalInvKw") if summary.get("totalInvKw") is not None else summary.get("invPowerKw", 0.0)
        inv_today = summary.get("todayKwh") if summary.get("todayKwh") is not None else summary.get("dailySolarKwh", 0.0)
        load_kw = summary.get("loadKw") if summary.get("loadKw") is not None else summary.get("loadPowerKw", 0.0)
        load_today = summary.get("loadTodayKwh", 0.0)
        load_cum = summary.get("loadCumulativeKwh", 0.0)
        bat_soc = summary.get("avgSoc") if summary.get("avgSoc") is not None else summary.get("avgBatterySoc", 0.0)
        bat_kw = summary.get("batNetKw") if summary.get("batNetKw") is not None else summary.get("totalBatteryKw", 0.0)
        contactor = summary.get("contactorStatus") or summary.get("lineContactor") or "-"

        # Inverters array fallback jika summary 0
        inverters = data.get("inverters", [])
        if inverters:
            active_invs = [inv for inv in inverters if inv.get("connected") or inv.get("powerKw", 0.0) > 0]
            if active_invs:
                if inv_kw == 0.0:
                    inv_kw = sum(inv.get("powerKw", 0.0) for inv in active_invs)
                if pv_kw == 0.0:
                    pv_kw = sum(sum(s.get("p", 0.0) for s in inv.get("strings", [])) for inv in active_invs)
                if inv_today == 0.0:
                    inv_today = sum(inv.get("todayKwh", 0.0) for inv in active_invs)

        # Batteries array fallback jika summary 0
        batteries = data.get("batteries", [])
        if batteries:
            active_bats = [b for b in batteries if b.get("connected") or b.get("soc", 0.0) > 0]
            if active_bats:
                if bat_soc == 0.0:
                    bat_soc = sum(b.get("soc", 0.0) for b in active_bats) / len(active_bats)
                if bat_kw == 0.0:
                    bat_kw = sum(b.get("powerKw", 0.0) for b in active_bats)

        # LVMDP (PM2230) fallback langsung
        pm = data.get("pm2230", {})
        if pm:
            if load_kw == 0.0:
                load_kw = pm.get("activePowerKw", pm.get("activePower", 0.0))
            if load_cum == 0.0:
                load_cum = pm.get("totalKwh", pm.get("cumKwh", 0.0))
            if load_today == 0.0:
                load_today = pm.get("todayKwh", 0.0)

        # PLC fallback untuk status kontaktor
        plc = data.get("plc", {})
        if plc:
            if contactor in ["-", "UNKNOWN", ""]:
                if plc.get("contactorClosed"):
                    contactor = "ON (Closed)"
                elif plc.get("connected"):
                    contactor = "OFF (Open)"
                else:
                    contactor = plc.get("status", "-")

        # Pyranometer
        weather = data.get("weather", {})
        irrad = weather.get("irradiance", 0.0)
        mod_t = weather.get("modTemp", 0.0)

        # Cetak Tampilan Konsol Monitoring Live
        print("\n" + "="*70)
        print(f"  [CLOUD VPS JAKARTA] REKAMAN TELEMETRI #{self.packet_count:04d}  |  {now_str}")
        print("="*70)
        print(f"  Lokasi Situs    : {site_name} (Kapasitas: {site_cap} kWp)")
        print(f"  Topik MQTT      : {topic}")
        print(f"  Status Link     : ONLINE & SYNCHRONIZED (Real-Time Uplink Sukses)")
        print("-"*70)
        print(f"  * SOLAR PV      : {pv_kw:.2f} kW  |  Produksi Hari Ini: {inv_today:.1f} kWh")
        print(f"  * INVERTER      : {inv_kw:.2f} kW  |  Radiasi Sensor   : {irrad:.0f} W/m2 (Suhu Modul: {mod_t:.1f} C)")
        print(f"  * BATERAI BESS  : SOC {bat_soc:.1f}%  |  Daya: {bat_kw:+.2f} kW")
        print(f"  * LVMDP GARDU   : Daya Beban: {load_kw:.2f} kW  |  Beban Hari Ini: {load_today:.1f} kWh")
        print(f"  * BEBAN KUMULATIF : {load_cum:,.1f} kWh (Total Penggunaan Selama Perangkat Hidup)")
        print(f"  * KONTAKTOR Q0  : {contactor} (Kontrol Distribusi Beban Warga)")
        print("="*70)
        print("  [KONTROL REMOTE]: Tekan 'c' lalu Enter untuk Toggle Kontaktor Q0.0 | 'q' untuk Keluar")

    def parse_variable_length(self, data, offset):
        multiplier = 1
        value = 0
        while True:
            if offset >= len(data): return value, offset
            byte = data[offset]
            offset += 1
            value += (byte & 127) * multiplier
            multiplier *= 128
            if (byte & 128) == 0: break
        return value, offset

    def handle_server_client(self, conn, addr):
        print(f"\n[SERVER CLOUD] Koneksi diterima dari Dashboard AIO PC ({addr[0]}:{addr[1]})")
        with self.lock:
            self.clients.append(conn)

        buf = bytearray()
        try:
            while self.running:
                chunk = conn.recv(8192)
                if not chunk: break
                buf.extend(chunk)

                while len(buf) > 0:
                    pkt_type = buf[0] >> 4
                    if len(buf) < 2: break
                    val, data_start = self.parse_variable_length(buf, 1)
                    total_len = data_start + val
                    if len(buf) < total_len: break

                    pkt = buf[:total_len]
                    del buf[:total_len]

                    if pkt_type == 1: # CONNECT
                        conn.sendall(b'\x20\x02\x00\x00')
                        print(f"[SERVER CLOUD] Handshake MQTT Berhasil! Sesi komunikasi aktif.")
                    elif pkt_type == 8: # SUBSCRIBE
                        msg_id = pkt[data_start:data_start+2] if len(pkt) >= data_start+2 else b'\x00\x01'
                        conn.sendall(b'\x90\x03' + msg_id + b'\x00')
                        print(f"[SERVER CLOUD] AIO PC berhasil berlangganan topik remote control!")
                    elif pkt_type == 12: # PINGREQ
                        conn.sendall(b'\xd0\x00')
                    elif pkt_type == 3: # PUBLISH
                        flags = pkt[0] & 0x0F
                        qos = (flags >> 1) & 0x03
                        curr = data_start
                        topic_len = struct.unpack('>H', pkt[curr:curr+2])[0]
                        curr += 2
                        topic = pkt[curr:curr+topic_len].decode('utf-8', errors='ignore')
                        curr += topic_len

                        if qos > 0:
                            msg_id = pkt[curr:curr+2]
                            curr += 2
                            conn.sendall(b'\x40\x02' + msg_id)

                        payload_str = pkt[curr:].decode('utf-8', errors='ignore')
                        self.display_telemetry(topic, payload_str)
                    elif pkt_type == 14: # DISCONNECT
                        break
        except Exception:
            pass
        finally:
            with self.lock:
                if conn in self.clients: self.clients.remove(conn)
            try: conn.close()
            except: pass

    def send_remote_command(self, action="toggle"):
        payload_dict = {
            "command": "contactor_control",
            "action": action,
            "operator": "Cloud_Superadmin_Jakarta",
            "timestamp": int(time.time())
        }
        payload_bytes = json.dumps(payload_dict).encode('utf-8')

        if self.mode == "client" and self.mqtt_client:
            self.mqtt_client.publish(self.target_control_topic, json.dumps(payload_dict), qos=1)
            print(f"\n[SUKSES] Perintah Remote '{action}' terkirim via broker lokal ke topik '{self.target_control_topic}'!")
            return

        with self.lock:
            if not self.clients:
                print("\n[PERINGATAN] Tidak ada AIO PC yang terhubung saat ini.")
                return

            topic_bytes = self.target_control_topic.encode('utf-8')
            var_header = struct.pack('>H', len(topic_bytes)) + topic_bytes
            rem_len = len(var_header) + len(payload_bytes)

            pkt = bytearray([0x30])
            val = rem_len
            while True:
                byte = val % 128
                val //= 128
                if val > 0: byte |= 128
                pkt.append(byte)
                if val == 0: break
            pkt.extend(var_header)
            pkt.extend(payload_bytes)

            for c in self.clients:
                try: c.sendall(pkt)
                except: pass
            print(f"\n[SUKSES] Perintah Remote '{action}' terkirim ke AIO PC via topik '{self.target_control_topic}'!")

    def start(self):
        # 1. Coba apakah port 1883 sudah digunakan (misal oleh Mosquitto lokal)
        sock_test = socket.socket(socket.AF_INET, socket.SOCK_STREAM)
        sock_test.settimeout(0.5)
        port_in_use = False
        try:
            sock_test.connect(('127.0.0.1', self.port))
            port_in_use = True
            sock_test.close()
        except Exception:
            port_in_use = False

        if port_in_use:
            # Mode Client Listener (Karena Broker Mosquitto sudah aktif di komputer ini)
            self.mode = "client"
            print("="*70)
            print("  [CLOUD VPS JAKARTA] SIMULATOR RECEIVER (BROKER MOSQUITTO TERDETEKSI)")
            print("="*70)
            print(f"  Broker Aktif     : 127.0.0.1:{self.port} (Mosquitto Running)")
            print(f"  Topik Pantauan   : ssc/# (Mendengarkan seluruh telemetri & status)")
            print("="*70)
            print("  PETUNJUK PENGUJIAN:")
            print("  1. Di AIO PC Dashboard, buka menu Pengaturan -> Sinkronisasi Cloud VPS.")
            print(f"  2. Isi Broker Host: IP Komputer ini (atau '127.0.0.1') | Port: {self.port}.")
            print("  3. Mode TLS: NONAKTIFKAN (Off) | Simpan Pengaturan.")
            print("  4. Paket telemetri akan langsung muncul secara live di layar ini!")
            print("="*70 + "\n")

            try:
                import paho.mqtt.client as mqtt
                def on_connect(client, userdata, flags, rc):
                    if rc == 0:
                        print(f"[CLOUD VIEWER] Berhasil terhubung ke Broker! Menunggu paket telemetri...\n")
                        client.subscribe("ssc/#", qos=0)
                    else:
                        print(f"[CLOUD VIEWER] Gagal terhubung ke broker, kode: {rc}")

                def on_message(client, userdata, msg):
                    try:
                        p_str = msg.payload.decode('utf-8', errors='ignore')
                        self.display_telemetry(msg.topic, p_str)
                    except Exception as err:
                        print("Error decode payload:", err)

                self.mqtt_client = mqtt.Client(client_id="cloud-vps-console-viewer")
                self.mqtt_client.on_connect = on_connect
                self.mqtt_client.on_message = on_message
                self.mqtt_client.connect("127.0.0.1", self.port, 60)
                self.mqtt_client.loop_forever()
            except Exception as e:
                print(f"[ERROR] Gagal menghubungkan client listener ke broker: {e}")
                return

        # 2. Mode Server Mandiri (Jika port 1883 kosong)
        self.mode = "server"
        try:
            self.sock = socket.socket(socket.AF_INET, socket.SOCK_STREAM)
            self.sock.setsockopt(socket.SOL_SOCKET, socket.SO_REUSEADDR, 1)
            self.sock.bind((self.host, self.port))
            self.sock.listen(5)
            print("="*70)
            print("  [CLOUD VPS JAKARTA] SIMULATOR STANDALONE SERVER")
            print("="*70)
            print(f"  Port Listen      : {self.port} (Standar MQTT TCP)")
            print(f"  Host / Bind      : {self.host} (Mendukung localhost & LAN)")
            print(f"  Topik Telemetri  : ssc/# (Auto-Receive semua paket)")
            print("="*70)
            print("  PETUNJUK PENGUJIAN:")
            print("  1. Di AIO PC Dashboard, buka menu Pengaturan -> Sinkronisasi Cloud VPS.")
            print("  2. Isi Broker Host: IP Komputer ini (atau '127.0.0.1') | Port: 1883.")
            print("  3. Mode TLS: NONAKTIFKAN (Off) | Simpan Pengaturan.")
            print("  4. Paket telemetri akan langsung muncul secara live di layar ini!")
            print("="*70 + "\n")

            while self.running:
                conn, addr = self.sock.accept()
                t = threading.Thread(target=self.handle_server_client, args=(conn, addr), daemon=True)
                t.start()
        except Exception as e:
            print(f"[ERROR SERVER] Gagal menjalankan server di port {self.port}: {e}")

def keyboard_listener(sim):
    while sim.running:
        try:
            cmd = input().strip().lower()
            if cmd == 'c':
                sim.send_remote_command("toggle")
            elif cmd == 'on':
                sim.send_remote_command("close")
            elif cmd == 'off':
                sim.send_remote_command("open")
            elif cmd == 'q':
                print("[INFO] Menutup Simulator Cloud VPS...")
                sim.running = False
                os._exit(0)
        except (EOFError, KeyboardInterrupt):
            sim.running = False
            break

if __name__ == '__main__':
    sim = CloudVpsSimulator()
    t_kb = threading.Thread(target=keyboard_listener, args=(sim,), daemon=True)
    t_kb.start()
    sim.start()
