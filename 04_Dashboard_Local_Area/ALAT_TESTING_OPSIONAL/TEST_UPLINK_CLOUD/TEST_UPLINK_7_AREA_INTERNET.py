#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
=============================================================================
ALAT UJI REAL-TIME: PENGIRIMAN TELEMETRI 7 AREA KE CLOUD BROKER INTERNET
Local Area SCADA & Remote Monitoring System (RMS) PLTS Hybrid 3T
=============================================================================
Alat ini memvalidasi apakah telemetri seluruh 7 Wilayah PLTS Hybrid dapat
dikirim dan diterima secara nyata melintasi internet publik tanpa perlu
menunggu server VPS selesai disewa.

Broker Publik : broker.hivemq.com (Port 1883) / broker.emqx.io
Web Viewer    : http://www.hivemq.com/demos/websocket-client/
Topik Pantau  : ssc/# (Wildcard seluruh area)
=============================================================================
"""

import os
import sys
import time
import json
import random
from datetime import datetime

# Windows encoding safeguard
if sys.platform == "win32":
    try:
        sys.stdout.reconfigure(encoding='utf-8', errors='replace')
    except Exception:
        pass

try:
    import paho.mqtt.client as mqtt
except ImportError:
    print("[ERROR] Library 'paho-mqtt' belum terpasang. Jalankan: pip install paho-mqtt")
    input("\nTekan Enter untuk keluar...")
    sys.exit(1)

BROKER_HOST = "broker.hivemq.com"
BROKER_PORT = 1883

AREA_FILES = [
    ("area-01", "CONFIG_7_WILAYAH/config_area_01_labobar.json"),
    ("area-02", "CONFIG_7_WILAYAH/config_area_02_nurkat.json"),
    ("area-03", "CONFIG_7_WILAYAH/config_area_03_woja.json"),
    ("area-04", "CONFIG_7_WILAYAH/config_area_04_romnus.json"),
    ("area-05", "CONFIG_7_WILAYAH/config_area_05_lingada.json"),
    ("area-06", "CONFIG_7_WILAYAH/config_area_06_langaliwu.json"),
    ("area-07", "CONFIG_7_WILAYAH/config_area_07_samparong.json"),
]

def generate_area_payload(cfg):
    now_dt = datetime.now()
    area_id = cfg.get("areaId", "area-01")
    area_name = cfg.get("areaName", "Area PLTS")
    cap_kw = cfg.get("capacityKw", 160)
    inv_list = cfg.get("hardware", {}).get("inverters", [])
    inv_count = len(inv_list)
    inv_kw = inv_list[0].get("capacityKw", 40) if inv_list else 40

    # Simulasi beban siang hari normal
    solar_ratio = round(random.uniform(0.65, 0.85), 2)
    pv_total_kw = round(cap_kw * solar_ratio, 2)
    load_kw = round(cap_kw * random.uniform(0.20, 0.40), 2)
    bat_soc = round(random.uniform(70.0, 95.0), 1)

    inverters_data = []
    for inv in inv_list:
        inv_id = inv.get("id", 1)
        m_id = inv.get("modbusId", inv_id)
        p_unit = round(pv_total_kw / inv_count, 2)
        inverters_data.append({
            "id": inv_id,
            "modbusId": m_id,
            "name": inv.get("name", f"Inverter {inv_id}"),
            "sn": inv.get("serialNumber", f"SN-INV-{inv_id}"),
            "connected": True,
            "status": "Normal",
            "powerKw": p_unit,
            "todayKwh": round(p_unit * 4.2, 1),
            "dcTemp": round(random.uniform(42.0, 48.0), 1),
            "acTemp": round(random.uniform(44.0, 50.0), 1),
            "gridV": [220.5, 221.0, 219.8],
            "gridI": [round(p_unit * 1.5, 1)] * 3,
            "gridFreq": 50.0,
            "battSoc": int(bat_soc),
            "battV": 532.4,
            "battI": 12.5,
            "battP": 6655,
            "faultHex": "0x0000000000000000",
            "warnHex": "0x00000000",
            "alerts": [],
            "hasFault": False,
            "hasWarning": False,
            "strings": [
                {"name": "PV1", "v": 620.0, "i": 8.5, "p": round(p_unit * 0.25, 2)},
                {"name": "PV2", "v": 622.0, "i": 8.4, "p": round(p_unit * 0.25, 2)},
                {"name": "PV3", "v": 619.5, "i": 8.6, "p": round(p_unit * 0.25, 2)},
                {"name": "PV4", "v": 621.0, "i": 8.5, "p": round(p_unit * 0.25, 2)},
            ]
        })

    payload = {
        "areaId": area_id,
        "areaName": area_name,
        "site": {
            "areaId": area_id,
            "areaName": area_name,
            "capacityKw": cap_kw
        },
        "timestamp": now_dt.strftime("%Y-%m-%d %H:%M:%S"),
        "epoch": int(now_dt.timestamp()),
        "alertSummary": {
            "total": 0,
            "critical": 0,
            "warning": 0,
            "system_healthy": True
        },
        "alerts": [],
        "summary": {
            "totalPvKw": pv_total_kw,
            "pvPowerKw": pv_total_kw,
            "totalInvKw": pv_total_kw,
            "invPowerKw": pv_total_kw,
            "todayKwh": round(pv_total_kw * 4.2, 1),
            "dailySolarKwh": round(pv_total_kw * 4.2, 1),
            "loadKw": load_kw,
            "loadPowerKw": load_kw,
            "loadTodayKwh": round(load_kw * 5.0, 1),
            "loadCumulativeKwh": round(15420.0 + random.uniform(10, 50), 1),
            "avgSoc": bat_soc,
            "avgBatterySoc": bat_soc,
            "batNetKw": round((pv_total_kw - load_kw) * 0.8, 2),
            "totalBatteryKw": round((pv_total_kw - load_kw) * 0.8, 2),
            "contactorClosed": True,
            "contactorStatus": "1 (CLOSED)",
            "lineContactor": "CLOSED (BEBAN WARGA ON)",
            "linkStatus": "ONLINE",
            "hardwarePort": "10.10.10.6:502"
        },
        "inverters": inverters_data,
        "batteries": [
            {
                "id": i + 1,
                "code": f"BMS-{area_id.upper()}-0{i + 1}",
                "name": f"Baterai {i + 1}",
                "connected": True,
                "status": "Online (Charging)",
                "soc": bat_soc,
                "volt": 532.4,
                "current": 12.5,
                "powerKw": 6.65,
                "temp": 28.5,
                "alarm": "NORMAL"
            }
            for i in range(inv_count)
        ],
        "pm2230": {
            "connected": True,
            "activePowerKw": load_kw,
            "reactivePowerKvar": round(load_kw * 0.15, 2),
            "apparentPowerKva": round(load_kw * 1.02, 2),
            "pf": 0.98,
            "freqHz": 50.0,
            "vLn": [220.5, 221.0, 219.8],
            "current": [round(load_kw * 1.5, 1)] * 3 + [0.5],
            "todayKwh": round(load_kw * 5.0, 1),
            "totalKwh": 15420.5,
            "cumKwh": 15420.5
        },
        "plc": {
            "connected": True,
            "status": "ONLINE (Schneider M241 10.10.10.4:502 Normal)",
            "contactorClosed": True,
            "scanTimeMs": 1.2,
            "reg10": 1,
            "reg26": 1
        },
        "weather": {
            "connected": True,
            "irradiance": round(solar_ratio * 1000.0, 1),
            "temp": 32.5,
            "modTemp": 46.2,
            "humidity": 55.0,
            "windSpeed": 2.4,
            "windDir": 135,
            "dailyMj": 14.85,
            "status": "Normal (Slave ID 1)"
        }
    }
    return payload

def main():
    print("=" * 76)
    print("  UJI PENGIRIMAN TELEMETRI 7 WILAYAH PLTS HYBRID LEWAT INTERNET PUBLIK")
    print("=" * 76)
    print(f" Target Broker Internet : {BROKER_HOST}:{BROKER_PORT} (HiveMQ Cloud Public)")
    print(" Web Viewer Gratis      : http://www.hivemq.com/demos/websocket-client/")
    print(" Topik Berlangganan     : ssc/# (Mencakup seluruh 7 area)")
    print("=" * 76)
    print("\n[1/3] Menghubungkan ke Broker Cloud Internet...")

    try:
        client = mqtt.Client(mqtt.CallbackAPIVersion.VERSION2, client_id=f"test-uplink-7area-{int(time.time())}")
    except Exception:
        client = mqtt.Client(client_id=f"test-uplink-7area-{int(time.time())}")
    try:
        t0 = time.time()
        client.connect(BROKER_HOST, BROKER_PORT, 60)
        client.loop_start()
        lat = round((time.time() - t0) * 1000, 1)
        print(f"[SUKSES] Terhubung ke Broker Cloud Internet dalam {lat} ms!\n")
    except Exception as e:
        print(f"[GAGAL] Tidak dapat terhubung ke internet: {e}")
        input("\nTekan Enter untuk keluar...")
        return

    print("[2/3] Membuka Website Viewer:")
    print("      Silakan buka browser di Laptop atau HP Anda ke:")
    print("      >> http://www.hivemq.com/demos/websocket-client/")
    print("      - Klik tombol: 'Connect'")
    print("      - Klik: 'Add New Topic Subscription' -> Masukkan: ssc/# -> Klik 'Subscribe'")
    print("-" * 76)

    # Membaca config ke-7 wilayah
    configs = []
    script_dir = os.path.dirname(os.path.abspath(__file__))
    for aid, fpath in AREA_FILES:
        candidate = fpath
        if not os.path.exists(candidate):
            candidate = os.path.join(script_dir, "..", "..", fpath)
        if not os.path.exists(candidate):
            candidate = os.path.join(script_dir, fpath)
        if os.path.exists(candidate):
            try:
                with open(candidate, "r", encoding="utf-8-sig") as fp:
                    configs.append(json.load(fp))
            except Exception as e:
                print(f"[!] Gagal baca {candidate}: {e}")

    print(f"\n[3/3] Memulai transmisi telemetri untuk {len(configs)} Wilayah secara berkala...")
    print("      (Tekan Ctrl + C untuk menghentikan pengujian)\n")

    siklus = 1
    try:
        while True:
            print(f"\n--- [SIKLUS #{siklus}] Pengiriman Telemetri 7 Area @ {datetime.now().strftime('%H:%M:%S')} ---")
            for cfg in configs:
                topic = cfg.get("mqtt", {}).get("topicTelemetry", f"ssc/{cfg.get('areaId')}/telemetry")
                payload_dict = generate_area_payload(cfg)
                payload_json = json.dumps(payload_dict)

                res = client.publish(topic, payload_json, qos=0)
                inv_count = len(payload_dict.get("inverters", []))
                pv_kw = payload_dict["summary"]["pvPowerKw"]
                load_kw = payload_dict["summary"]["loadKw"]

                print(f"  [OK] {cfg.get('areaName'):<18} ({cfg.get('capacityKw')}kW, {inv_count} Inv) -> "
                      f"PV: {pv_kw:>5.1f} kW | Beban: {load_kw:>4.1f} kW | Topik: {topic}")
                time.sleep(0.3)

            siklus += 1
            print("  -> Menunggu 5 detik untuk siklus transmisi berikutnya...")
            time.sleep(5)
    except KeyboardInterrupt:
        print("\n\n[INFO] Pengujian dihentikan oleh pengguna.")
    finally:
        client.loop_stop()
        client.disconnect()
        print("[INFO] Koneksi internet ditutup. Selesai.")

if __name__ == '__main__':
    main()
