#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
=============================================================================
SIMULATOR UPLINK MQTT 7 AREA PLTS HYBRID 3T -> CENTRAL CLOUD RMS
=============================================================================
Mensimulasikan ke-7 PC Lokal Area (Desa Labobar, Nurkat, Natahabe Woja,
Romnus, Lingada, Langaliwu, Samparong) mengirim payload JSON telemetri MQTT
sesuai format persis server.py lokal ke Central Server (default 127.0.0.1:1883).
=============================================================================
"""

import os
import sys
import json
import time
import math
import random
from datetime import datetime
import paho.mqtt.client as mqtt

if sys.platform == "win32":
    try:
        sys.stdout.reconfigure(encoding="utf-8", errors="replace")
    except Exception:
        pass

BASE_DIR = os.path.dirname(os.path.abspath(__file__))
REGISTRY_PATH = os.path.join(BASE_DIR, "areas_registry.json")

MQTT_HOST = os.environ.get("SIM_MQTT_HOST", "127.0.0.1")
MQTT_PORT = int(os.environ.get("SIM_MQTT_PORT", "1883"))
INTERVAL_SEC = float(os.environ.get("SIM_INTERVAL_SEC", "3.0"))


def build_area_payload(area, tick, daily_state):
    aid = area["areaId"]
    cap = float(area["capacityKw"])
    inv_n = int(area.get("inverterCount", 4))

    # Faktor cuaca dinamis berbeda tipis per area
    seed_offset = int(aid.split("-")[1]) * 0.7
    sun_factor = max(0.25, min(0.92, 0.68 + 0.18 * math.sin(tick * 0.15 + seed_offset) + random.uniform(-0.04, 0.04)))
    irrad = round(sun_factor * 1020.0, 0)
    pv_kw = round(cap * sun_factor * 0.85, 2)
    load_kw = round(cap * random.uniform(0.28, 0.56), 2)

    # Akumulasi kWh harian
    st = daily_state[aid]
    st["pv_kwh"] += pv_kw * (INTERVAL_SEC / 3600.0) * 15.0  # dipercepat dikit utk visual
    st["load_kwh"] += load_kw * (INTERVAL_SEC / 3600.0) * 15.0
    st["soc"] = max(25.0, min(98.0, st["soc"] + (pv_kw - load_kw) * 0.015))
    st["daily_mj"] = min(24.0, st["daily_mj"] + (irrad * 0.00012))

    bat_kw = round(pv_kw - load_kw, 2)
    inv_each = round(pv_kw / inv_n, 2)
    kwh_each = round(st["pv_kwh"] / inv_n, 1)

    inverters = []
    batteries = []
    for idx in range(1, inv_n + 1):
        inverters.append({
            "id": idx,
            "name": f"Inverter {idx}",
            "sn": f"260829{aid[-2:]}{idx:02d}",
            "connected": True,
            "status": "Normal (Running)",
            "powerKw": round(inv_each * random.uniform(0.96, 1.04), 2),
            "todayKwh": kwh_each,
            "totalKwh": round(12500.0 + kwh_each, 1),
            "dcTemp": round(random.uniform(38.0, 46.0), 1),
            "acTemp": round(random.uniform(36.0, 44.0), 1),
            "gridV": [230.5, 231.2, 229.8],
            "gridI": [12.1, 11.9, 12.4],
            "gridFreq": 50.01,
            "battSoc": round(st["soc"], 1),
            "alerts": [],
            "hasFault": False,
            "hasWarning": False,
            "strings": [
                {"name": f"PV{s}", "v": 640.0, "i": round(inv_each / 4 / 0.64, 1), "p": round(inv_each / 4, 2)}
                for s in range(1, 5)
            ]
        })
        batteries.append({
            "id": idx,
            "code": f"BMS-{aid[-2:]}-{idx:02d}",
            "name": f"Baterai {idx}",
            "connected": True,
            "status": "Charging" if bat_kw >= 0 else "Discharging",
            "soc": round(st["soc"] + random.uniform(-0.8, 0.8), 1),
            "volt": round(512.0 + (st["soc"] - 50) * 0.35, 1),
            "current": round((bat_kw / inv_n) * 1000.0 / 515.0, 1),
            "powerKw": round(bat_kw / inv_n, 2),
            "temp": round(random.uniform(29.0, 34.5), 1),
            "alarm": "NORMAL"
        })

    now_dt = datetime.now()
    return {
        "areaId": aid,
        "areaName": area["areaName"],
        "site": {
            "areaId": aid,
            "areaName": area["areaName"],
            "capacityKw": cap
        },
        "timestamp": now_dt.strftime("%Y-%m-%d %H:%M:%S"),
        "epoch": int(now_dt.timestamp()),
        "alertSummary": {"total": 0, "critical": 0, "warning": 0, "system_healthy": True},
        "alerts": [],
        "summary": {
            "totalPvKw": pv_kw,
            "totalInvKw": round(pv_kw * 0.96, 2),
            "todayKwh": round(st["pv_kwh"], 1),
            "loadKw": load_kw,
            "loadTodayKwh": round(st["load_kwh"], 1),
            "loadCumulativeKwh": round(48500.0 + st["load_kwh"], 1),
            "avgSoc": round(st["soc"], 1),
            "batNetKw": bat_kw,
            "contactorClosed": True,
            "contactorStatus": "ON (Closed)",
            "linkStatus": "ONLINE"
        },
        "inverters": inverters,
        "batteries": batteries,
        "pm2230": {
            "connected": True,
            "activePowerKw": load_kw,
            "reactivePowerKvar": round(load_kw * 0.14, 2),
            "apparentPowerKva": round(load_kw * 1.03, 2),
            "pf": 0.972,
            "freqHz": 50.02,
            "vLn": [230.2, 231.0, 229.5],
            "current": [round(load_kw * 1.45, 1)] * 3 + [1.2],
            "todayKwh": round(st["load_kwh"], 1),
            "totalKwh": round(48500.0 + st["load_kwh"], 1)
        },
        "plc": {
            "connected": True,
            "status": "ONLINE (Normal)",
            "contactorClosed": True,
            "scanTimeMs": 4.2
        },
        "weather": {
            "connected": True,
            "irradiance": irrad,
            "temp": round(random.uniform(29.5, 33.8), 1),
            "modTemp": round(random.uniform(44.0, 54.0), 1),
            "humidity": round(random.uniform(62.0, 78.0), 1),
            "windSpeed": round(random.uniform(1.8, 5.4), 1),
            "windDir": random.choice([45, 90, 135, 180, 225]),
            "dailyMj": round(st["daily_mj"], 2),
            "status": "Online (WP-2S)"
        }
    }


def main():
    with open(REGISTRY_PATH, "r", encoding="utf-8") as f:
        registry = json.load(f)
    areas = registry["areas"]

    daily_state = {
        a["areaId"]: {
            "pv_kwh": round(a["capacityKw"] * random.uniform(2.1, 3.6), 1),
            "load_kwh": round(a["capacityKw"] * random.uniform(1.5, 2.7), 1),
            "soc": round(random.uniform(58.0, 88.0), 1),
            "daily_mj": round(random.uniform(9.5, 16.2), 2)
        }
        for a in areas
    }

    try:
        client = mqtt.Client(mqtt.CallbackAPIVersion.VERSION2, client_id="ssc-sim-7-areas")
    except Exception:
        client = mqtt.Client(client_id="ssc-sim-7-areas")

    print(f"[SIMULATOR] Menghubungkan ke MQTT Broker {MQTT_HOST}:{MQTT_PORT} ...")
    client.connect(MQTT_HOST, MQTT_PORT, keepalive=60)
    client.loop_start()
    print(f"[SIMULATOR] Aktif! Mengirim telemetri 7 Area setiap {INTERVAL_SEC} detik (Tekan Ctrl+C untuk berhenti).")

    tick = 0
    try:
        while True:
            tick += 1
            for a in areas:
                payload = build_area_payload(a, tick, daily_state)
                topic = a["topicTelemetry"]
                client.publish(topic, json.dumps(payload), qos=0)
            print(f"[{datetime.now().strftime('%H:%M:%S')}] Batch #{tick:04d} — 7 Area telemetry published ke {MQTT_HOST}:{MQTT_PORT}")
            time.sleep(INTERVAL_SEC)
    except KeyboardInterrupt:
        print("\n[SIMULATOR] Dihentikan.")
    finally:
        client.loop_stop()
        client.disconnect()


if __name__ == "__main__":
    main()
