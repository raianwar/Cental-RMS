#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
Generator Konfigurasi 7 Wilayah PLTS Hybrid (Panel LVMDP)
Sesuai Dokumen DAFTAR_7_AREA_LVMDP.md & Arsitektur_dan_Tech_Stack_SCADA_PLTS_7_Area.xlsx
"""

import json
import os

AREAS = [
    {
        "num": "01",
        "id": "area-01",
        "slug": "labobar",
        "name": "Desa Labobar",
        "sub": "Klaster W3 - Maluku / Kepulauan Tanimbar",
        "loc": "Desa Labobar, Kepulauan Tanimbar (Klaster W3)",
        "gps": "-7.1500, 131.6000",
        "pfx": "LBB",
        "inv_count": 4,
        "inv_kw": 40,
        "tot_kw": 160,
        "cluster": "w3"
    },
    {
        "num": "02",
        "id": "area-02",
        "slug": "nurkat",
        "name": "Desa Nurkat",
        "sub": "Klaster W3 - Maluku / Kepulauan Tanimbar",
        "loc": "Desa Nurkat, Kepulauan Tanimbar (Klaster W3)",
        "gps": "-7.2000, 131.6500",
        "pfx": "NKT",
        "inv_count": 4,
        "inv_kw": 40,
        "tot_kw": 160,
        "cluster": "w3"
    },
    {
        "num": "03",
        "id": "area-03",
        "slug": "woja",
        "name": "Desa Natahabe Woja",
        "sub": "Klaster W5 - NTB & NTT / Kepulauan Flores",
        "loc": "Desa Natahabe Woja, Flores (Klaster W5)",
        "gps": "-8.5000, 120.4000",
        "pfx": "WJA",
        "inv_count": 3,
        "inv_kw": 50,
        "tot_kw": 150,
        "cluster": "w5"
    },
    {
        "num": "04",
        "id": "area-04",
        "slug": "romnus",
        "name": "Desa Romnus",
        "sub": "Klaster W3 - Maluku / Kepulauan Tanimbar",
        "loc": "Desa Romnus, Kepulauan Tanimbar (Klaster W3)",
        "gps": "-7.3000, 131.5000",
        "pfx": "RMS",
        "inv_count": 3,
        "inv_kw": 40,
        "tot_kw": 120,
        "cluster": "w3"
    },
    {
        "num": "05",
        "id": "area-05",
        "slug": "lingada",
        "name": "Desa Lingada",
        "sub": "Klaster W3 - Maluku / Kepulauan Tanimbar",
        "loc": "Desa Lingada, Kepulauan Tanimbar (Klaster W3)",
        "gps": "-7.2500, 131.5500",
        "pfx": "LGD",
        "inv_count": 3,
        "inv_kw": 40,
        "tot_kw": 120,
        "cluster": "w3"
    },
    {
        "num": "06",
        "id": "area-06",
        "slug": "langaliwu",
        "name": "Desa Langaliwu",
        "sub": "Klaster W5 - NTB & NTT / Kepulauan Flores",
        "loc": "Desa Langaliwu, Flores (Klaster W5)",
        "gps": "-8.6000, 120.7000",
        "pfx": "LGW",
        "inv_count": 4,
        "inv_kw": 35,
        "tot_kw": 140,
        "cluster": "w5"
    },
    {
        "num": "07",
        "id": "area-07",
        "slug": "samparong",
        "name": "Desa Samparong",
        "sub": "Klaster W5 - NTB & NTT / Kepulauan Flores",
        "loc": "Desa Samparong, Flores (Klaster W5)",
        "gps": "-8.4500, 120.3000",
        "pfx": "SMP",
        "inv_count": 5,
        "inv_kw": 50,
        "tot_kw": 250,
        "cluster": "w5"
    }
]

def main():
    base_dir = os.path.dirname(os.path.abspath(__file__))
    dirs_to_write = [
        os.path.join(base_dir, "CONFIG_7_WILAYAH"),
        os.path.join(base_dir, "PAKET_INSTALASI_PC_BARU", "CONFIG_7_WILAYAH")
    ]

    for d in dirs_to_write:
        os.makedirs(d, exist_ok=True)

    template_path = os.path.join(base_dir, "config.json")
    with open(template_path, "r", encoding="utf-8") as f:
        template = json.load(f)

    for a in AREAS:
        c = json.loads(json.dumps(template))
        c["version"] = "1.0.0"
        c["areaId"] = a["id"]
        c["areaName"] = a["name"]
        c["subTitle"] = a["sub"]
        c["capacityKw"] = a["tot_kw"]
        c["location"] = a["loc"]
        c["gpsCoordinates"] = a["gps"]

        # MQTT Config
        c["mqtt"] = {
            "enabled": True,
            "brokerHost": "vps.smartsolar.id",
            "port": 8883,
            "useTls": True,
            "clientId": f"ssc-edge-{a['id']}",
            "username": f"edge_{a['cluster']}_{a['slug']}",
            "password": "••••••••••••",
            "topicTelemetry": f"ssc/{a['cluster']}/{a['slug']}/telemetry",
            "topicStatus": f"ssc/{a['cluster']}/{a['slug']}/status",
            "topicControl": f"ssc/{a['cluster']}/{a['slug']}/control",
            "publishIntervalSec": 3
        }

        # Hardware Inverters
        c["hardware"]["gatewayModel"] = "PC All-In-One (Host Node) + PUSR TCP232-304 & CAN-USB"
        c["hardware"]["plcModel"] = "Schneider Modicon M241-24IO"
        c["hardware"]["inverterPrefix"] = f"INV-{a['pfx']}"
        c["hardware"]["inverterCount"] = a["inv_count"]

        inverters = []
        for idx in range(1, a["inv_count"] + 1):
            inverters.append({
                "id": idx,
                "code": f"INV-{a['pfx']}-{idx:02d}",
                "name": f"Inverter {idx}",
                "model": f"Deye SUN-{a['inv_kw']}K-SG01HP3-EU",
                "capacityKw": a["inv_kw"],
                "serialPort": "COM3",
                "baudRate": 9600,
                "port": 9600,
                "modbusId": idx,
                "serialNumber": "-" if idx > 2 else ("2608296544" if idx == 1 else "2608296556"),
                "commType": "RS485 to USB (COM3) / Modbus TCP Gateway",
                "status": "Offline (Terputus)"
            })
        c["hardware"]["inverters"] = inverters

        # Hardware Batteries (BESS)
        batteries = []
        for idx in range(1, a["inv_count"] + 1):
            batteries.append({
                "id": idx,
                "code": f"BMS-{a['pfx']}-{idx:02d}",
                "name": f"Baterai {idx}",
                "model": "Deye High Voltage LiFePO4 BMS",
                "hostInv": f"Inverter {idx} (Port CAN)",
                "voltage": 512,
                "capacityAh": 200,
                "capacityKwh": 102.4,
                "commType": "CAN Bus ke Inverter",
                "status": "Offline (Terputus)"
            })
        c["hardware"]["batteries"] = batteries

        # Inverter Gateway Config
        c["hardware"]["inverterGateway"] = {
            "enabled": False,
            "host": "192.168.1.201",
            "port": 502,
            "protocol": "rtu_over_tcp",
            "timeout": 2.0
        }

        # Sensors
        c["hardware"]["sensors"] = [
            {
                "id": 1,
                "code": f"PYR-{a['pfx']}-01",
                "param": "Radiasi Matahari (Solar Irradiance)",
                "model": "Weather Station WP-2S",
                "modbusId": 5,
                "register": "0x0000",
                "unit": "0 - 2000 W/m²",
                "commType": "Modbus RTU (COM3, 9600) / TCP Gateway",
                "status": "Standby (Sensor Belum Terpasang)"
            },
            {
                "id": 2,
                "code": f"TEMP-AMB-{a['num']}",
                "param": "Suhu Lingkungan (Ambient Air)",
                "model": "PT100 RTD Industrial Probe",
                "modbusId": 5,
                "register": "0x0002",
                "unit": "-40 s/d 85 °C",
                "commType": "Modbus RTU (COM3, 9600) / TCP Gateway",
                "status": "Standby (Sensor Belum Terpasang)"
            }
        ]
        c["hardware"]["bms"] = {
            "code": f"BMS-{a['pfx']}-01",
            "name": "Baterai 1"
        }
        c["hardware"]["pyrano"] = {
            "code": f"PYR-{a['pfx']}-01",
            "name": "Radiasi Matahari (Solar Irradiance)",
            "modbusId": 5
        }

        filename = f"config_area_{a['num']}_{a['slug']}.json"
        for d in dirs_to_write:
            out_path = os.path.join(d, filename)
            with open(out_path, "w", encoding="utf-8") as out_f:
                json.dump(c, out_f, indent=2, ensure_ascii=False)
            print(f"[OK] {filename} -> {a['name']} ({a['inv_count']} Inverters, {a['tot_kw']} kW)")

    print("\n[SUKSES] Seluruh 7 file konfigurasi wilayah berhasil digenerate!")

if __name__ == "__main__":
    main()
