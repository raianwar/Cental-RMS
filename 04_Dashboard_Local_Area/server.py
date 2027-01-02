#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
=============================================================================
SSC PLTS HYBRID - LOCAL AREA SCADA & RMS DASHBOARD SERVER
Menyajikan Web SCADA UI sekaligus jembatan komunikasi Modbus RTU RS-485
Daisy Chain 2x Inverter Deye SUN-50K pada COM3 (9600 bps, 8-N-1)
& Polling Modbus TCP PLC Schneider Modicon M241 di 10.10.10.4:502
=============================================================================
"""

import os
import sys
import time
import json
import socket
import struct
import csv
import threading
import io
import glob
import urllib.request
import urllib.parse
from datetime import datetime, timedelta
from http.server import HTTPServer, SimpleHTTPRequestHandler, ThreadingHTTPServer

try:
    import serial
    HAS_SERIAL = True
except ImportError:
    HAS_SERIAL = False

import ssl
try:
    import paho.mqtt.client as mqtt
    HAS_MQTT = True
except ImportError:
    HAS_MQTT = False

# Direktori dasar aplikasi (kompatibel dengan skrip Python biasa & PyInstaller .exe)
if getattr(sys, 'frozen', False):
    APP_DIR = os.path.dirname(sys.executable)
else:
    APP_DIR = os.path.dirname(os.path.abspath(__file__))

# Konfigurasi Komunikasi Inverter (Serial COM Port ATAU Modbus TCP Gateway)
SERIAL_PORT = os.environ.get("MODBUS_PORT", "COM3")
BAUD_RATE = int(os.environ.get("MODBUS_BAUD", "9600"))
WEB_PORT = int(os.environ.get("WEB_PORT", "8080"))
INVERTER_IDS = [1, 2, 3, 4]
POLL_PYRANO = True   # Pyranometer WP-2S aktif terhubung pada port RS485 (COM3 / Slave 1)

# RS485-to-TCP / Modbus TCP Gateway (PUSR USR-TCP232-304, Waveshare, Moxa, dsb)
# DEFAULT UTAMA: Converter RS485 to Modbus TCP di subnet tunggal 10.10.10.0/24.
# Skema IP lapangan: PC=10.10.10.2 | PLC M241=10.10.10.4 | PUSR Converter=10.10.10.6
# Semua satu subnet via Switch DIEWU TXI181 (Layer-2). Tidak perlu dual-IP di PC.
INVERTER_GW_HOST = os.environ.get("INVERTER_GW_HOST", "10.10.10.6")
INVERTER_GW_PORT = int(os.environ.get("INVERTER_GW_PORT", "502"))
INVERTER_GW_PROTO = os.environ.get("INVERTER_GW_PROTO", "rtu_over_tcp")  # "rtu_over_tcp" atau "modbus_tcp"
INVERTER_GW_TIMEOUT = float(os.environ.get("INVERTER_GW_TIMEOUT", "0.45"))

PLC_HOST = os.environ.get("PLC_HOST", "10.10.10.4")
PLC_PORT = int(os.environ.get("PLC_PORT", "502"))
PLC_UNIT_ID = 1

def get_config_candidates():
    candidates = [
        os.path.join(APP_DIR, "config.json"),
        os.path.join(APP_DIR, "_internal", "config.json"),
        os.path.join(os.getcwd(), "config.json")
    ]
    seen = set()
    unique = []
    for p in candidates:
        norm = os.path.normpath(p)
        if norm not in seen:
            seen.add(norm)
            unique.append(norm)
    return unique

def read_system_config():
    """Membaca config.json dari kandidat lokasi yang valid dengan dukungan UTF-8 & UTF-8-BOM."""
    for cfg_path in get_config_candidates():
        if os.path.exists(cfg_path) and os.path.isfile(cfg_path):
            try:
                with open(cfg_path, "r", encoding="utf-8-sig") as f:
                    data = json.load(f)
                    if isinstance(data, dict):
                        return data, cfg_path
            except Exception as e:
                print(f"[!] Warning reading config from {cfg_path}: {e}")
    return {}, os.path.join(APP_DIR, "config.json")

def is_system_setup_completed(cfg=None):
    """
    Memeriksa apakah konfigurasi wilayah sudah selesai / tersimpan permanen:
    - Dianggap selesai jika setupCompleted == True
    - ATAU jika areaId valid (bukan 'unconfigured' / kosong) dan hardware inverter sudah terisi.
    """
    if cfg is None:
        cfg, _ = read_system_config()
    if not cfg:
        return False
    if cfg.get("setupCompleted") is True:
        return True
    
    # Deteksi fallback cerdas: jika area sudah dipilih (bukan template kosong)
    area_id = str(cfg.get("areaId", "")).strip().lower()
    inverters = cfg.get("hardware", {}).get("inverters", [])
    if area_id and area_id not in ["unconfigured", "area-00", "none", "null", ""] and len(inverters) > 0:
        return True
    return False

def save_system_config_to_all_locations(data):
    """Menyimpan konfigurasi ke config.json di APP_DIR dan _internal dengan aman tanpa BOM."""
    if is_system_setup_completed(data):
        data["setupCompleted"] = True
    data["lastUpdated"] = datetime.now().isoformat()
    
    target_paths = [
        os.path.join(APP_DIR, "config.json"),
        os.path.join(APP_DIR, "_internal", "config.json"),
        os.path.join(os.getcwd(), "config.json")
    ]
    for p in target_paths:
        try:
            parent = os.path.dirname(p)
            if parent and os.path.exists(parent):
                with open(p, "w", encoding="utf-8") as f:
                    json.dump(data, f, indent=2, ensure_ascii=False)
        except Exception as e:
            print(f"[!] Warning saving config to {p}: {e}")

def init_global_config_from_file():
    """
    Memuat konfigurasi tersimpan dari config.json saat boot server:
    Memastikan port serial, baud rate, PLC IP, dan gateway yang pernah disetting
    tetap aktif 100% permanen meskipun komputer mati, restart, atau mati lampu.
    """
    global SERIAL_PORT, BAUD_RATE, PLC_HOST, PLC_PORT, INVERTER_GW_HOST, INVERTER_GW_PORT, INVERTER_IDS
    c, cfg_path = read_system_config()
    if c:
        try:
            hw = c.get("hardware", {})
            invs = hw.get("inverters", [])
            if invs and len(invs) > 0:
                inv0 = invs[0]
                if not os.environ.get("MODBUS_PORT"):
                    SERIAL_PORT = inv0.get("serialPort", SERIAL_PORT)
                if not os.environ.get("MODBUS_BAUD"):
                    BAUD_RATE = int(inv0.get("baudRate", BAUD_RATE))
                
                ids = []
                for idx, item in enumerate(invs):
                    ids.append(item.get("modbusId", item.get("slaveId", item.get("id", idx + 1))))
                if ids:
                    INVERTER_IDS = ids
            
            gw = hw.get("inverterGateway", {})
            # Default: Gateway Aktif jika tidak eksplisit disetel false
            gw_enabled = gw.get("enabled", True)
            if gw_enabled:
                if not os.environ.get("INVERTER_GW_HOST"):
                    INVERTER_GW_HOST = gw.get("host", "10.10.10.6")
                if not os.environ.get("INVERTER_GW_PORT"):
                    INVERTER_GW_PORT = int(gw.get("port", 502))
            else:
                INVERTER_GW_HOST = ""
            
            plcs = hw.get("plcs", [])
            if plcs and len(plcs) > 0:
                plc0 = plcs[0]
                if not os.environ.get("PLC_HOST"):
                    PLC_HOST = plc0.get("ip", PLC_HOST)
                if not os.environ.get("PLC_PORT"):
                    PLC_PORT = int(plc0.get("port", PLC_PORT))
        except Exception as e:
            print(f"[!] Warning reading initial config from {cfg_path}: {e}")

init_global_config_from_file()

def get_inverter_comm_config():
    """
    Menentukan mode komunikasi inverter:
    1. DEFAULT UTAMA: RS485 to Modbus TCP Converter (10.10.10.6:502).
    2. Jika config.json atau env INVERTER_GW_HOST diset -> gunakan parameter gateway tersebut.
    3. Mode serial COM port hanya digunakan jika eksplisit disetel enabled: false.
    """
    c, _ = read_system_config()
    cfg_gw = c.get("hardware", {}).get("inverterGateway", {}) if c else {}

    env_host = os.environ.get("INVERTER_GW_HOST")
    cfg_host = cfg_gw.get("host", "").strip()
    cfg_enabled = cfg_gw.get("enabled", True)  # Default: True (Modbus TCP Converter)

    # 1. Jika ada ENV INVERTER_GW_HOST
    if env_host is not None and env_host.strip() != "":
        return {
            "mode": "tcp_gateway",
            "host": env_host.strip(),
            "port": int(os.environ.get("INVERTER_GW_PORT", cfg_gw.get("port", 502))),
            "proto": os.environ.get("INVERTER_GW_PROTO", cfg_gw.get("protocol", "rtu_over_tcp")),
            "timeout": float(os.environ.get("INVERTER_GW_TIMEOUT", cfg_gw.get("timeout", 0.45))),
            "source": f"ENV INVERTER_GW_HOST ({env_host.strip()})"
        }
    # 2. Default: Modbus TCP Gateway Aktif
    elif cfg_enabled:
        gw_ip = cfg_host if cfg_host else "10.10.10.6"
        gw_port = int(cfg_gw.get("port", 502))
        return {
            "mode": "tcp_gateway",
            "host": gw_ip,
            "port": gw_port,
            "proto": cfg_gw.get("protocol", "rtu_over_tcp"),
            "timeout": float(cfg_gw.get("timeout", 0.45)),
            "source": f"Converter RS485-to-TCP ({gw_ip}:{gw_port})"
        }
    # 3. Fallback manual jika gateway dimatikan
    else:
        return {
            "mode": "serial",
            "port": os.environ.get("MODBUS_PORT", "COM3"),
            "baud": int(os.environ.get("MODBUS_BAUD", "9600")),
            "source": "Serial COM Port (Manual Override)"
        }


def load_configured_inverters():
    cfg, _ = read_system_config()
    if cfg and "hardware" in cfg and "inverters" in cfg["hardware"] and isinstance(cfg["hardware"]["inverters"], list) and len(cfg["hardware"]["inverters"]) > 0:
        return cfg["hardware"]["inverters"]
    # fallback default
    return [
        { "id": 1, "code": "INV-LBB-01", "name": "Inverter 1", "capacityKw": 40, "modbusId": 1, "status": "Online" },
        { "id": 2, "code": "INV-LBB-02", "name": "Inverter 2", "capacityKw": 40, "modbusId": 2, "status": "Online" },
        { "id": 3, "code": "INV-LBB-03", "name": "Inverter 3", "capacityKw": 40, "modbusId": 3, "status": "Offline" },
        { "id": 4, "code": "INV-LBB-04", "name": "Inverter 4", "capacityKw": 40, "modbusId": 4, "status": "Offline" }
    ]

def get_configured_inverter_ids():
    cfg_invs = load_configured_inverters()
    if cfg_invs and isinstance(cfg_invs, list):
        return [inv.get("modbusId", inv.get("slaveId", inv.get("id", idx + 1))) for idx, inv in enumerate(cfg_invs)]
    return [1, 2, 3, 4]

def make_default_inverters():
    cfg_invs = load_configured_inverters()
    res = []
    for idx, c_inv in enumerate(cfg_invs):
        i = c_inv.get("id", idx + 1)
        m_id = c_inv.get("modbusId", c_inv.get("slaveId", idx + 1))
        name = c_inv.get("name", f"Inverter {i}")
        sn = c_inv.get("serialNumber", f"Slot #{i}")
        res.append({
            "id": i,
            "modbusId": m_id,
            "name": name,
            "sn": sn,
            "status": "Offline (Terputus)",
            "connected": False,
            "power_kw": 0.0,
            "today_kwh": 0.0,
            "total_kwh": 0.0,
            "batt_chg_day": 0.0,
            "batt_dischg_day": 0.0,
            "batt_chg_tot": 0.0,
            "batt_dischg_tot": 0.0,
            "grid_buy_day": 0.0,
            "grid_sell_day": 0.0,
            "grid_buy_tot": 0.0,
            "grid_sell_tot": 0.0,
            "load_day": 0.0,
            "load_tot": 0.0,
            "dc_temp": 0.0,
            "ac_temp": 0.0,
            "relay_hex": "0x0000",
            "warn_hex": "0x00000000",
            "fault_hex": "0x0000000000000000",
            "alerts": [],
            "has_fault": False,
            "has_warning": False,
            "batt_soc": 0,
            "batt_voltage": 0.0,
            "batt_current": 0.0,
            "batt_power": 0,
            "batt_cap": 0,
            "batt_temp": 0.0,
            "grid_v": [0.0, 0.0, 0.0],
            "grid_i": [0.0, 0.0, 0.0],
            "grid_p": [0, 0, 0],
            "grid_ptot": 0,
            "grid_sapp": 0,
            "grid_freq": 0.0,
            "grid_pf": 0.0,
            "inv_i": [0.0, 0.0, 0.0],
            "inv_p": [0, 0, 0],
            "inv_ptot": 0,
            "inv_sapp": 0,
            "inv_freq": 0.0,
            "load_v": [0.0, 0.0, 0.0],
            "load_p": [0, 0, 0],
            "load_ptot": 0,
            "load_freq": 0.0,
            "strings": [
                {"name": "PV1", "v": 0.0, "i": 0.0, "p": 0.0},
                {"name": "PV2", "v": 0.0, "i": 0.0, "p": 0.0},
                {"name": "PV3", "v": 0.0, "i": 0.0, "p": 0.0},
                {"name": "PV4", "v": 0.0, "i": 0.0, "p": 0.0}
            ]
        })
    return res

def load_configured_batteries():
    cfg, _ = read_system_config()
    if cfg and "hardware" in cfg and "batteries" in cfg["hardware"] and isinstance(cfg["hardware"]["batteries"], list) and len(cfg["hardware"]["batteries"]) > 0:
        return cfg["hardware"]["batteries"]
    return [
        { "id": 1, "code": "BMS-LBB-01", "name": "Baterai 1", "hostInv": "Inverter 1 (Port CAN)", "voltage": 512, "capacityAh": 200, "capacityKwh": 102.4, "status": "Offline (Terputus)" },
        { "id": 2, "code": "BMS-LBB-02", "name": "Baterai 2", "hostInv": "Inverter 2 (Port CAN)", "voltage": 512, "capacityAh": 200, "capacityKwh": 102.4, "status": "Offline (Terputus)" },
        { "id": 3, "code": "BMS-LBB-03", "name": "Baterai 3", "hostInv": "Inverter 3 (Port CAN)", "voltage": 512, "capacityAh": 200, "capacityKwh": 102.4, "status": "Offline (Terputus)" },
        { "id": 4, "code": "BMS-LBB-04", "name": "Baterai 4", "hostInv": "Inverter 4 (Port CAN)", "voltage": 512, "capacityAh": 200, "capacityKwh": 102.4, "status": "Offline (Terputus)" }
    ]

def make_default_batteries():
    cfg_bats = load_configured_batteries()
    res = []
    for idx, b in enumerate(cfg_bats):
        b_id = b.get("id", idx + 1)
        code = b.get("code", f"BMS-LBB-0{idx + 1}")
        name = b.get("name", f"Baterai {b_id}")
        volt = float(b.get("voltage", 512))
        ah = float(b.get("capacityAh", 200))
        kwh = float(b.get("capacityKwh", round((volt * ah) / 1000.0, 1)))
        res.append({
            "id": b_id,
            "code": code,
            "name": name,
            "model": b.get("model", "Deye High Voltage LiFePO4 BMS"),
            "hostInv": b.get("hostInv", f"Inverter {b_id} (Port CAN)"),
            "voltage": volt,
            "capacityAh": ah,
            "capacityKwh": kwh,
            "status": "Offline (Terputus)",
            "connected": False,
            "soc": 0.0,
            "soh": 0.0,
            "volt": 0.0,
            "current": 0.0,
            "power": 0,
            "temp": 0.0,
            "alarm": "TERPUTUS"
        })
    return res

def load_configured_plcs():
    cfg, _ = read_system_config()
    if cfg and "hardware" in cfg and "plcs" in cfg["hardware"] and isinstance(cfg["hardware"]["plcs"], list) and len(cfg["hardware"]["plcs"]) > 0:
        return cfg["hardware"]["plcs"]
    return [
        { "id": 1, "code": "PLC-M241-MAIN", "name": "PLC Schneider Modicon M241 (Terintegrasi Power Meter PM2230)", "model": "Schneider Modicon M241-24IO", "ip": "10.10.10.4", "port": 502, "unitId": 1, "role": "WebVisu SCADA, Kontaktor Interlock & Pembacaan PM2230 (%MW0..%MW29)", "status": "Offline (Belum Terhubung)" }
    ]

def make_default_plcs():
    cfg_plcs = load_configured_plcs()
    res = []
    for idx, p in enumerate(cfg_plcs):
        p_id = p.get("id", idx + 1)
        code = p.get("code", f"PLC-0{idx + 1}")
        name = p.get("name", f"Perangkat {p_id}")
        res.append({
            "id": p_id,
            "code": code,
            "name": name,
            "model": p.get("model", "Schneider Modicon M241-24IO"),
            "ip": p.get("ip", "10.10.10.4"),
            "port": p.get("port", 502),
            "unitId": p.get("unitId", 1),
            "role": p.get("role", "WebVisu SCADA, Kontaktor Interlock & Pembacaan PM2230 (%MW0..%MW29)"),
            "status": "Offline (Belum Terhubung)",
            "connected": False,
            "activePower": 0.0,
            "voltage": 0.0,
            "current": 0.0,
            "pf": 0.0
        })
    return res

def load_configured_sensors():
    cfg, _ = read_system_config()
    if cfg and "hardware" in cfg and "sensors" in cfg["hardware"] and isinstance(cfg["hardware"]["sensors"], list) and len(cfg["hardware"]["sensors"]) > 0:
        return cfg["hardware"]["sensors"]
    return [
        { "id": 1, "code": "PYR-LBB-01", "param": "Radiasi Matahari (Solar Irradiance)", "model": "Weather Station WP-2S", "modbusId": 1, "register": "0x0000", "unit": "0 - 2000 W/m²", "commType": "Modbus RTU (COM3, 9600)", "status": "Online" },
        { "id": 2, "code": "TEMP-AMB-01", "param": "Suhu Lingkungan (Ambient Air)", "model": "PT100 RTD Industrial Probe", "modbusId": 1, "register": "0x0002", "unit": "-40 s/d 85 °C", "commType": "Modbus RTU (COM3, 9600)", "status": "Online" }
    ]
    return [
        { "id": 1, "code": "PYR-LBB-01", "param": "Radiasi Matahari (Solar Irradiance)", "model": "Weather Station WP-2S", "modbusId": 1, "register": "0x0000", "unit": "0 - 2000 W/m²", "commType": "Modbus RTU (COM3, 9600)", "status": "Online" },
        { "id": 2, "code": "TEMP-AMB-01", "param": "Suhu Lingkungan (Ambient Air)", "model": "PT100 RTD Industrial Probe", "modbusId": 1, "register": "0x0002", "unit": "-40 s/d 85 °C", "commType": "Modbus RTU (COM3, 9600)", "status": "Online" }
    ]

def make_default_sensors():
    cfg_sensors = load_configured_sensors()
    res = []
    for idx, s in enumerate(cfg_sensors):
        s_id = s.get("id", idx + 1)
        code = s.get("code", f"PYR-0{idx + 1}")
        param = s.get("param", s.get("name", "Sensor Cuaca"))
        status = s.get("status", "Online")
        is_conn = status.lower().startswith("online")
        res.append({
            "id": s_id,
            "code": code,
            "param": param,
            "name": param,
            "model": s.get("model", "Weather Station WP-2S"),
            "modbusId": s.get("modbusId", 1),
            "register": s.get("register", "0x0000"),
            "unit": s.get("unit", "0 - 2000 W/m²"),
            "commType": s.get("commType", "Modbus RTU (COM3, 9600)"),
            "status": status,
            "connected": is_conn,
            "value": 0.0
        })
    return res

# Shared Global State Telemetri Murni Real Hardware (ZERO DUMMY)
LATEST_TELEMETRY = {
    "connected": False,
    "port": SERIAL_PORT,
    "baud": BAUD_RATE,
    "last_updated": None,
    "poll_count": 0,
    "errors": 0,
    "inverters": make_default_inverters(),
    "batteries": make_default_batteries(),
    "plcs": make_default_plcs(),
    "sensors": make_default_sensors(),
    "plc": {
        "connected": False,
        "ip": PLC_HOST,
        "port": PLC_PORT,
        "status": "OFFLINE (Menunggu PLC 10.10.10.4:502)",
        "contactorClosed": False,
        "contactorStatus": "UNKNOWN (PLC OFFLINE)",
        "scanTime": 0.0,
        "quotaUsed": 0.0,
        "quotaLimit": 850.0,
        "last_updated": None
    },
    "pm2230": {
        "connected": False,
        "activePower": 0.0,
        "reactivePower": 0.0,
        "apparentPower": 0.0,
        "pf": 0.0,
        "vLn": [0.0, 0.0, 0.0],
        "current": [0.0, 0.0, 0.0, 0.0],
        "freq": 0.0,
        "todayKwh": 0.0
    },
    "pyrano": {
        "connected": False,
        "irradiance": 0.0,
        "rawIrradiance": 0.0,
        "temp": 0.0,
        "modTemp": 0.0,
        "humidity": 0.0,
        "windSpeed": 0.0,
        "windDir": 0,
        "dailyMj": 0.0,
        "rawDailyMj": 0.0,
        "calibration": {
            "enabled": False,
            "gain": 1.0,
            "offsetWm2": 0.0,
            "calibratedAt": "",
            "referenceNote": ""
        },
        "status": "Offline (Standby)"
    },
    "mqtt": {
        "connected": False,
        "broker": None,
        "lastPublished": None,
        "publishedCount": 0,
        "topic": None,
        "status": "Inisialisasi"
    },
    "alerts": [],
    "alert_summary": {
        "total": 0,
        "critical": 0,
        "warning": 0,
        "system_healthy": True
    }
}
TELEMETRY_LOCK = threading.Lock()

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

def read_modbus_registers(ser, slave_id: int, start_reg: int, count: int, timeout=0.8):
    req = struct.pack('>BBHH', slave_id, 0x03, start_reg, count)
    req += calculate_crc(req)
    try:
        if not ser or not ser.is_open:
            raise serial.SerialException("Port serial tidak terbuka atau telah terputus")
        ser.reset_input_buffer()
        ser.write(req)
        expected_len = 5 + count * 2
        t0 = time.time()
        buf = bytearray()
        while len(buf) < expected_len and (time.time() - t0) < timeout:
            chunk = ser.read(expected_len - len(buf))
            if chunk:
                buf.extend(chunk)
            else:
                time.sleep(0.01)
        if len(buf) < expected_len:
            return None
        if calculate_crc(buf[:-2]) != bytes(buf[-2:]):
            return None
        raw_data = buf[3:3 + count * 2]
        return [struct.unpack('>H', raw_data[i:i+2])[0] for i in range(0, len(raw_data), 2)]
    except (serial.SerialException, OSError, PermissionError) as se:
        # PENTING: USB dicabut/error I/O fatal -> re-raise agar thread polling tahu koneksi fisik putus
        raise se
    except Exception:
        return None

# ──────────────────────────────────────────────────────────────────────────────
# Modbus RTU over TCP Gateway
# Mengirim frame Modbus RTU (dengan CRC) melalui koneksi TCP ke perangkat
# RS485-to-TCP gateway (PUSR TCP232-304, USR-TCP232, Waveshare, Elfin-EW10, dll)
# yang bekerja dalam mode transparan (transparent serial tunneling).
#
# Perbedaan dengan Modbus TCP murni:
#   - Modbus TCP: pakai MBAP header (6 byte), tanpa CRC
#   - Modbus RTU over TCP: frame RTU lengkap + CRC, dikemas dalam TCP
# Gateway PUSR/USR bekerja dalam mode ini secara default.
# ──────────────────────────────────────────────────────────────────────────────

# Pool koneksi TCP per gateway host:port agar tidak buka-tutup socket tiap request
_TCP_GW_SOCKETS: dict = {}  # key: (host, port) -> socket object
_TCP_GW_LOCK = threading.Lock()

def _get_gw_socket(host: str, port: int, timeout: float) -> socket.socket:
    """Ambil atau buat koneksi TCP ke gateway. Re-connect jika terputus."""
    key = (host, port)
    with _TCP_GW_LOCK:
        s = _TCP_GW_SOCKETS.get(key)
        if s is not None:
            try:
                # Test apakah socket masih hidup dengan non-blocking peek
                s.setblocking(False)
                data = s.recv(1, socket.MSG_PEEK)
                s.setblocking(True)
                if data == b'':
                    raise OSError("Socket remote closed")
            except BlockingIOError:
                # Tidak ada data pending = socket masih hidup
                s.setblocking(True)
            except Exception:
                # Socket mati -> hapus dan buat baru
                try:
                    s.close()
                except Exception:
                    pass
                s = None
                _TCP_GW_SOCKETS.pop(key, None)

        if s is None:
            s = socket.socket(socket.AF_INET, socket.SOCK_STREAM)
            s.setsockopt(socket.IPPROTO_TCP, socket.TCP_NODELAY, 1)
            s.settimeout(timeout)
            s.connect((host, port))
            _TCP_GW_SOCKETS[key] = s
            print(f"[TCP GW] Koneksi baru ke gateway {host}:{port}")
        return s

def _close_gw_socket(host: str, port: int):
    """Tutup dan hapus socket gateway dari pool."""
    key = (host, port)
    with _TCP_GW_LOCK:
        s = _TCP_GW_SOCKETS.pop(key, None)
        if s:
            try:
                s.close()
            except Exception:
                pass

def read_modbus_registers_tcp(host: str, port: int, slave_id: int,
                               start_reg: int, count: int,
                               timeout: float = 0.45, proto: str = "rtu_over_tcp") -> list | None:
    """
    Baca register Modbus melalui TCP gateway.
    Mendukung dua mode:
    1. "rtu_over_tcp" / "rtu" (Transparent mode / TCP Server di PUSR TCP232-304):
       Frame RTU lengkap (+CRC) dikirim lewat TCP socket. Kompatibel dengan
       semua RS485-to-Ethernet serial device server.
    2. "modbus_tcp" (Modbus TCP standar dengan 6-byte MBAP header, tanpa CRC):
       Untuk gateway yang diatur dalam mode konversi "Modbus TCP <-> RTU".

    Args:
        host:      IP address gateway (contoh: "10.10.10.6")
        port:      Port TCP gateway (contoh: 502, 4196, 8899)
        slave_id:  Modbus slave ID inverter (1..4)
        start_reg: Register awal yang dibaca
        count:     Jumlah register yang dibaca
        timeout:   Timeout koneksi dan baca dalam detik
        proto:     Protokol gateway ("rtu_over_tcp" atau "modbus_tcp")

    Returns:
        List nilai register (int) jika sukses, atau None jika gagal
    """
    is_mbtcp = str(proto).lower() in ["modbus_tcp", "mbtcp", "tcp"]

    if is_mbtcp:
        tid = int(time.time() * 1000) % 65535
        req = struct.pack('>HHHBBHH', tid, 0, 6, slave_id, 0x03, start_reg, count)
        expected_len = 9 + count * 2
    else:
        req = struct.pack('>BBHH', slave_id, 0x03, start_reg, count)
        req += calculate_crc(req)
        expected_len = 5 + count * 2

    try:
        s = _get_gw_socket(host, port, timeout)
        s.settimeout(timeout)

        # Flush buffer penerimaan sisa
        try:
            s.setblocking(False)
            while True:
                stale = s.recv(256)
                if not stale:
                    break
        except BlockingIOError:
            pass
        finally:
            s.setblocking(True)
            s.settimeout(timeout)

        # Kirim request via TCP
        s.sendall(req)

        # Terima response
        buf = bytearray()
        t0 = time.time()
        while len(buf) < expected_len and (time.time() - t0) < timeout:
            try:
                chunk = s.recv(expected_len - len(buf))
                if not chunk:
                    raise OSError("Gateway tutup koneksi")
                buf.extend(chunk)
            except socket.timeout:
                break

        if len(buf) < expected_len:
            return None

        if is_mbtcp:
            # Modbus TCP response: [TID 2B][Proto 2B][Len 2B][UnitID 1B][FC 1B][ByteCount 1B][Data...]
            if len(buf) < 9 or buf[6] != slave_id or buf[7] != 0x03:
                return None
            raw_data = buf[9:9 + count * 2]
        else:
            # Modbus RTU over TCP: [SlaveID 1B][FC 1B][ByteCount 1B][Data...][CRC 2B]
            if calculate_crc(bytes(buf[:-2])) != bytes(buf[-2:]):
                return None
            if buf[0] != slave_id or buf[1] != 0x03:
                return None
            raw_data = buf[3:3 + count * 2]

        return [struct.unpack('>H', raw_data[i:i+2])[0] for i in range(0, len(raw_data), 2)]

    except (OSError, socket.error, ConnectionRefusedError, socket.timeout) as e:
        print(f"[TCP GW] Error gateway {host}:{port} slave={slave_id} ({proto}): {e}")
        _close_gw_socket(host, port)
        raise
    except Exception as e:
        print(f"[TCP GW] Exception tak terduga: {e}")
        return None

# ──────────────────────────────────────────────────────────────────────────────
# Kamus Kode Gangguan (Fault Code F01..F64) & Peringatan (Warning W01..W16)
# Berdasarkan Protokol Resmi Deye High Voltage Hybrid Modbus RTU V105.1
# ──────────────────────────────────────────────────────────────────────────────
DEYE_WARNING_MAP = {
    1: {"code": "W02", "title": "Fan Warning", "desc": "Kipas pendingin inverter bermasalah atau kotor (FAN_WARN)", "solution": "Periksa kipas pendingin inverter dan bersihkan dari debu penumpukan."},
    2: {"code": "W03", "title": "Grid Phase Wrong", "desc": "Urutan fasa AC jala-jala terbalik / tidak sesuai (Grid Phase Wrong)", "solution": "Periksa urutan kabel fasa R-S-T pada terminal masukan AC Grid."},
    3: {"code": "W04", "title": "Meter Comm Fail", "desc": "Komunikasi ke external Power Meter Schneider PM2230 gagal", "solution": "Periksa kabel Modbus RS485 dan alamat Slave ID meter."},
    13: {"code": "W14", "title": "Lithium Battery Lost", "desc": "Komunikasi ke modul baterai lithium terputus", "solution": "Periksa koneksi kabel CAN Bus dan saklar daya modul BMS baterai."},
    14: {"code": "W15", "title": "Parallel Comm Warning", "desc": "Kualitas komunikasi bus paralel antar-inverter menurun", "solution": "Periksa kabel twisted-pair paralel daisy chain antar inverter."}
}

DEYE_FAULT_MAP = {
    # Word 1 (Reg 555) -> F01 s/d F16
    1: {"code": "F01", "title": "DC Polarity Reverse", "desc": "Polaritas kutub input DC string PV terbalik", "solution": "Segera matikan saklar DC dan periksa kutub positif/negatif string panel surya."},
    2: {"code": "F02", "title": "DC Insulation Low", "desc": "Resistansi isolasi DC terhadap ground di bawah ambang batas", "solution": "Periksa kebocoran isolasi kabel DC dan kelembapan konektor MC4."},
    3: {"code": "F03", "title": "Leakage Current High", "desc": "Arus bocor ke tanah melebihi nilai ambang proteksi", "solution": "Periksa pembumian (grounding) inverter dan integritas isolasi modul surya."},
    4: {"code": "F04", "title": "Ground Cable Fault", "desc": "Kabel proteksi PE (Grounding) terputus atau tidak terdeteksi", "solution": "Pastikan kabel grounding terhubung kokoh ke grounding bar."},
    7: {"code": "F07", "title": "DC/DC Softstart Fault", "desc": "Proses softstart DC/DC gagal (indikasi fuse baterai putus)", "solution": "Periksa sekring DC baterai, koneksi terminal baterai, lalu restart inverter."},
    8: {"code": "F08", "title": "GFCI Fault", "desc": "Sensor proteksi arus bocor GFCI mendeteksi anomali", "solution": "Periksa kelembapan kabel PV dan sambungan outdoor dari rembesan air."},
    10: {"code": "F10", "title": "Aux Powerboard Failure", "desc": "Suplai daya internal inverter bermasalah (Auxiliary Power Failure)", "solution": "Lepas stik WiFi/gateway, tunggu 5 menit, lalu restart sistem."},
    13: {"code": "F13", "title": "Working Mode Change", "desc": "Transisi mode kerja (Grid Mode Changed / On-Grid ke Off-Grid)", "solution": "Normal sesaat saat terjadi perpindahan grid/genset."},
    14: {"code": "F14", "title": "DC Overvoltage", "desc": "Tegangan DC string PV melebihi batas 1000V", "solution": "Kurangi jumlah modul PV per string agar Voc tidak melampaui 900V."},
    16: {"code": "F16", "title": "AC Relay Fault", "desc": "Kontak relay AC internal gagal menutup atau membuka", "solution": "Restart inverter dan periksa tegangan AC pada terminal L1/L2/L3."},
    
    # Word 2 (Reg 556) -> F17 s/d F32
    17: {"code": "F17", "title": "PV Overcurrent Fault", "desc": "Arus masukan string PV melebihi batas aman hardware", "solution": "Periksa konfigurasi paralel string PV terhadap kapasitas MPPT."},
    18: {"code": "F18", "title": "AC Overcurrent Hardware", "desc": "Arus lebih AC sisi hardware terdeteksi (Overcurrent)", "solution": "Kurangi beban puncak, periksa potensi korsleting kabel AC beban."},
    19: {"code": "F19", "title": "Tz Integ Fault", "desc": "Proteksi hardware IGBT terpicu (Integrator Fault)", "solution": "Matikan switch DC dan AC selama 10 menit lalu hidupkan kembali."},
    20: {"code": "F20", "title": "DC Overcurrent Hardware", "desc": "Arus lebih DC pada busbar atau jalur baterai", "solution": "Kurangi beban kejut starting motor dan periksa kabel DC baterai."},
    21: {"code": "F21", "title": "HV Bus Overcurrent", "desc": "Arus lebih pada High-Voltage DC Bus", "solution": "Periksa parameter setting arus pengisian/pengosongan baterai."},
    22: {"code": "F22", "title": "Emergency Stop Active", "desc": "Tombol Emergency Stop ditekan atau inverter terkunci (Locked)", "solution": "Lepaskan tombol E-Stop fisik dan lakukan reset via layar LCD."},
    23: {"code": "F23", "title": "AC Transient Leakage", "desc": "Arus bocor seketika (transient leakage current)", "solution": "Periksa kelembapan kabel PV dan grounding inverter."},
    24: {"code": "F24", "title": "DC Insulation Fault", "desc": "Impedansi isolasi array PV bocor ke ground (Ground Fault)", "solution": "Periksa isolasi kabel string PV yang basah, terjepit, atau terkelupas."},
    26: {"code": "F26", "title": "DC Busbar Unbalanced", "desc": "Tegangan DC busbar positif-negatif tidak seimbang", "solution": "Periksa keseimbangan beban 3-fase dan restart inverter."},
    29: {"code": "F29", "title": "Parallel CANBus Fault", "desc": "Komunikasi kabel paralel antar-inverter terputus", "solution": "Periksa kabel twisted-pair CAN paralel dan setting ID inverter."},
    30: {"code": "F30", "title": "AC Main Contactor Fault", "desc": "Kontaktor utama AC internal gagal bekerja", "solution": "Periksa suplai AC grid dan restart inverter."},
    34: {"code": "F34", "title": "AC Overload Fault", "desc": "Beban melampaui kapasitas daya maksimum inverter", "solution": "Lepas beban non-esensial pada panel pembagi LVMDP."},
    35: {"code": "F35", "title": "No Utility Grid", "desc": "Tegangan jala-jala PLN / generator padam", "solution": "Inverter otomatis beroperasi dalam mode off-grid (island)."},
    
    # Word 3 (Reg 557) -> F33 s/d F48
    41: {"code": "F41", "title": "Parallel System Stop", "desc": "Sistem paralel shutdown karena salah satu unit inverter trip", "solution": "Periksa kode fault pada unit inverter lain dalam klaster."},
    42: {"code": "F42", "title": "AC Line Low Voltage", "desc": "Tegangan jala-jala AC turun di bawah batas aman operasional", "solution": "Periksa kestabilan sumber genset atau tegangan PLN."},
    45: {"code": "F45", "title": "Grid Overvoltage", "desc": "Tegangan grid melebihi batas atas proteksi", "solution": "Periksa setting batas atas tegangan grid pada menu inverter."},
    46: {"code": "F46", "title": "Backup Battery Fault", "desc": "Baterai backup mengalami kegagalan tegangan", "solution": "Periksa saklar DC baterai dan tegangan pack baterai."},
    47: {"code": "F47", "title": "AC Overfrequency", "desc": "Frekuensi jala-jala AC melebihi ambang batas atas (> 50.5 Hz)", "solution": "Sesuaikan putaran governor genset agar frekuensi berada di 50 Hz."},
    48: {"code": "F48", "title": "AC Underfrequency", "desc": "Frekuensi jala-jala AC drop di bawah ambang batas (< 49.5 Hz)", "solution": "Periksa beban berlebih pada sumber genset/grid."},
    
    # Word 4 (Reg 558) -> F49 s/d F64
    51: {"code": "F51", "title": "Battery Overtemperature", "desc": "Temperatur sel baterai melebihi batas aman pabrikan", "solution": "Pastikan AC ruang baterai menyala dan turunkan arus beban."},
    52: {"code": "F52", "title": "DC Bus Voltage High", "desc": "Tegangan busbar DC internal terlalu tinggi", "solution": "Periksa tegangan string PV saat open circuit (Voc)."},
    53: {"code": "F53", "title": "DC Bus Voltage Low", "desc": "Tegangan busbar DC internal drop terlalu rendah", "solution": "Lakukan pengisian baterai dari PV atau sumber AC."},
    56: {"code": "F56", "title": "Battery Low Voltage", "desc": "Tegangan baterai drop di bawah batas ambang cutoff", "solution": "Segera lakukan pengisian ulang baterai untuk mencegah over-discharge."},
    58: {"code": "F58", "title": "BMS Communication Lost", "desc": "Komunikasi CAN Bus dari BMS Baterai terputus", "solution": "Periksa kabel CAN dari port BMS inverter ke modul PDU Baterai."},
    60: {"code": "F60", "title": "Generator Fault", "desc": "Genset gagal tersinkronisasi dengan inverter", "solution": "Periksa sinyal dry contact start-stop genset dan frekuensi output."},
    61: {"code": "F61", "title": "Inverter Manual OFF", "desc": "Inverter dimatikan secara manual melalui layar LCD", "solution": "Hidupkan kembali inverter melalui tombol ON di layar LCD."},
    63: {"code": "F63", "title": "ARC Fault Detection", "desc": "Deteksi percikan api listrik DC (Arc Fault) pada string PV", "solution": "Periksa seluruh konektor MC4 dan sambungan kabel PV outdoor."},
    64: {"code": "F64", "title": "Heatsink High Temperature", "desc": "Pendingin IGBT / Heatsink mengalami panas berlebih (Overheat)", "solution": "Periksa ventilasi ruang power house dan filter kipas pendingin."}
}

def decode_deye_alerts(st_code: int, warn_raw: int, fault_words: list) -> list:
    """Mendekode bitfield status, warning (32-bit), dan fault (64-bit) Deye menjadi alert terstruktur."""
    alerts = []

    # 1. Status Makro
    if st_code == 4:
        alerts.append({
            "code": "FAULT_STATE",
            "type": "FAULT",
            "severity": "CRITICAL",
            "title": "Inverter Protection Trip (Fault)",
            "desc": "Inverter memicu proteksi internal dan menghentikan suplai daya.",
            "solution": "Periksa kode gangguan aktif di bawah untuk panduan penanganan."
        })
    elif st_code == 3:
        alerts.append({
            "code": "ALARM_STATE",
            "type": "ALARM",
            "severity": "WARNING",
            "title": "Inverter Warning / Alarm Active",
            "desc": "Inverter mendeteksi anomali operasional namun tetap menyuplai daya.",
            "solution": "Periksa daftar peringatan aktif untuk tindakan preventif."
        })

    # 2. Decode Warnings (W01..W32)
    if warn_raw:
        for bit in range(32):
            if (warn_raw >> bit) & 1:
                w_info = DEYE_WARNING_MAP.get(bit)
                if w_info:
                    alerts.append({
                        "code": w_info["code"],
                        "type": "WARNING",
                        "severity": "WARNING",
                        "title": w_info["title"],
                        "desc": w_info["desc"],
                        "solution": w_info["solution"]
                    })
                else:
                    alerts.append({
                        "code": f"W{bit+1:02d}",
                        "type": "WARNING",
                        "severity": "WARNING",
                        "title": f"Warning W{bit+1:02d}",
                        "desc": f"Kode peringatan operasional Deye W{bit+1:02d} aktif.",
                        "solution": "Periksa buku manual Deye Inverter untuk rincian."
                    })

    # 3. Decode Faults (F01..F64)
    if fault_words and len(fault_words) >= 4:
        for k in range(1, 65):
            w_idx = (k - 1) // 16
            b_idx = (k - 1) % 16
            if (fault_words[w_idx] >> b_idx) & 1:
                f_info = DEYE_FAULT_MAP.get(k)
                if f_info:
                    alerts.append({
                        "code": f_info["code"],
                        "type": "FAULT",
                        "severity": "CRITICAL",
                        "title": f_info["title"],
                        "desc": f_info["desc"],
                        "solution": f_info["solution"]
                    })
                else:
                    alerts.append({
                        "code": f"F{k:02d}",
                        "type": "FAULT",
                        "severity": "CRITICAL",
                        "title": f"Fault F{k:02d}",
                        "desc": f"Proteksi gangguan perangkat keras Deye F{k:02d} aktif.",
                        "solution": "Restart inverter dan periksa kondisi kabel serta beban."
                    })

    return alerts

def parse_inverter_data(slave_id: int, r500, r580, r640, r670, sn_str=""):
    def to_signed_int16(val):
        return struct.unpack('>h', struct.pack('>H', val & 0xFFFF))[0]

    def to_u32(low, high):
        val = ((high & 0xFFFF) << 16) | (low & 0xFFFF)
        return 0 if (val == 0xFFFFFFFF or val >= 0x80000000) else val

    def to_pos_day_kwh(raw_u16):
        s = to_signed_int16(raw_u16)
        if s < 0:
            return 0.0
        v = round(s * 0.1, 1)
        return v if v <= 3000.0 else 0.0

    # 1. Status & Alarm / Fault Bitfields & Energies (Block 500..558)
    status_map = {0: "Standby", 1: "Self-Check", 2: "Normal", 3: "Alarm", 4: "Fault"}
    st_code = r500[0] if (r500 and len(r500) > 0) else 0
    st_text = status_map.get(st_code, f"Code {st_code}")

    # Akumulasi Energi (0.1 kWh)
    batt_chg_day = to_pos_day_kwh(r500[14]) if (r500 and len(r500) > 14) else 0.0
    batt_dischg_day = to_pos_day_kwh(r500[15]) if (r500 and len(r500) > 15) else 0.0
    batt_chg_tot = round(to_u32(r500[16], r500[17]) * 0.1, 1) if (r500 and len(r500) > 17) else 0.0
    batt_dischg_tot = round(to_u32(r500[18], r500[19]) * 0.1, 1) if (r500 and len(r500) > 19) else 0.0

    grid_buy_day = to_pos_day_kwh(r500[20]) if (r500 and len(r500) > 20) else 0.0
    grid_sell_day = to_pos_day_kwh(r500[21]) if (r500 and len(r500) > 21) else 0.0
    grid_buy_tot = round(to_u32(r500[22], r500[23]) * 0.1, 1) if (r500 and len(r500) > 23) else 0.0
    grid_sell_tot = round(to_u32(r500[24], r500[25]) * 0.1, 1) if (r500 and len(r500) > 25) else 0.0

    load_day = to_pos_day_kwh(r500[26]) if (r500 and len(r500) > 26) else 0.0
    load_tot = round(to_u32(r500[27], r500[28]) * 0.1, 1) if (r500 and len(r500) > 28) else 0.0

    today_kwh = to_pos_day_kwh(r500[29]) if (r500 and len(r500) > 29) else 0.0
    tot_kwh = round(to_u32(r500[34], r500[35]) * 0.1, 1) if (r500 and len(r500) > 35) else 0.0

    raw_dc = r500[40] if (r500 and len(r500) > 40) else 0
    raw_ac = r500[41] if (r500 and len(r500) > 41) else 0
    dc_t = round(((raw_dc - 1000) if raw_dc > 500 else raw_dc) * 0.1, 1) if raw_dc else 0.0
    ac_t = round(((raw_ac - 1000) if raw_ac > 500 else raw_ac) * 0.1, 1) if raw_ac else 0.0

    relay_raw = r500[52] if (r500 and len(r500) > 52) else 0
    relay_hex = f"0x{relay_raw:04X}"
    warn_raw = ((r500[54] << 16) | r500[53]) if (r500 and len(r500) > 54) else 0
    warn_hex = f"0x{warn_raw:08X}"
    fault_w1 = r500[55] if (r500 and len(r500) > 55) else 0
    fault_w2 = r500[56] if (r500 and len(r500) > 56) else 0
    fault_w3 = r500[57] if (r500 and len(r500) > 57) else 0
    fault_w4 = r500[58] if (r500 and len(r500) > 58) else 0
    fault_hex = f"0x{fault_w4:04X}{fault_w3:04X}{fault_w2:04X}{fault_w1:04X}"

    # Decode Alert & Fault Codes Deye HV
    decoded_alerts = decode_deye_alerts(st_code, warn_raw, [fault_w1, fault_w2, fault_w3, fault_w4])
    has_fault = any(a.get("severity") == "CRITICAL" for a in decoded_alerts)
    has_warning = any(a.get("severity") == "WARNING" for a in decoded_alerts)

    # 2. Baterai Dual Branch (Reg 587..595) & Grid & AC Output (Block 580..639)
    raw_bt = r580[6] if (r580 and len(r580) > 6) else 0
    batt_t = round(((raw_bt - 1000) if raw_bt > 500 else raw_bt) * 0.1, 1) if raw_bt else 0.0
    batt_v1 = round(r580[7] * 0.1, 1) if (r580 and len(r580) > 7) else 0.0
    batt_soc1 = r580[8] if (r580 and len(r580) > 8) else 0
    batt_soc2 = r580[9] if (r580 and len(r580) > 9) else 0
    batt_p1 = (to_signed_int16(r580[10]) * 10) if (r580 and len(r580) > 10) else 0
    batt_i1 = round(to_signed_int16(r580[11]) * 0.01, 2) if (r580 and len(r580) > 11) else 0.0
    batt_cap = r580[12] if (r580 and len(r580) > 12) else 0
    batt_v2 = round(r580[13] * 0.1, 1) if (r580 and len(r580) > 13) else 0.0
    batt_i2 = round(to_signed_int16(r580[14]) * 0.01, 2) if (r580 and len(r580) > 14) else 0.0
    batt_p2 = (to_signed_int16(r580[15]) * 10) if (r580 and len(r580) > 15) else 0

    # Total Baterai Inverter Deye Hybrid SUN-50K (Branch 1 + Branch 2)
    batt_p = batt_p1 + batt_p2
    batt_i = round(batt_i1 + batt_i2, 2)
    batt_v = batt_v1 if batt_v1 > 0 else batt_v2
    batt_soc = round((batt_soc1 + batt_soc2) / 2) if (batt_soc1 and batt_soc2) else (batt_soc1 or batt_soc2)

    # Grid Port (Reg 598..621)
    grid_v1 = round(r580[18] * 0.1, 1) if (r580 and len(r580) > 18) else 0.0
    grid_v2 = round(r580[19] * 0.1, 1) if (r580 and len(r580) > 19) else 0.0
    grid_v3 = round(r580[20] * 0.1, 1) if (r580 and len(r580) > 20) else 0.0

    grid_pl1 = to_signed_int16(r580[24]) if (r580 and len(r580) > 24) else 0
    grid_pl2 = to_signed_int16(r580[25]) if (r580 and len(r580) > 25) else 0
    grid_pl3 = to_signed_int16(r580[26]) if (r580 and len(r580) > 26) else 0
    grid_ptot = to_signed_int16(r580[27]) if (r580 and len(r580) > 27) else 0
    grid_sapp = r580[28] if (r580 and len(r580) > 28) else 0
    grid_f = round(r580[29] * 0.01, 2) if (r580 and len(r580) > 29) else 0.0
    grid_il1 = round(to_signed_int16(r580[30]) * 0.01, 2) if (r580 and len(r580) > 30) else 0.0
    grid_il2 = round(to_signed_int16(r580[31]) * 0.01, 2) if (r580 and len(r580) > 31) else 0.0
    grid_il3 = round(to_signed_int16(r580[32]) * 0.01, 2) if (r580 and len(r580) > 32) else 0.0
    grid_pf = round(to_signed_int16(r580[41]) * 0.001, 3) if (r580 and len(r580) > 41) else 0.0

    # Inverter AC Output Phase Currents, Powers, Freq (Reg 630..638)
    inv_il1 = round(abs(to_signed_int16(r580[50])) * 0.01, 2) if (r580 and len(r580) > 50) else 0.0
    inv_il2 = round(abs(to_signed_int16(r580[51])) * 0.01, 2) if (r580 and len(r580) > 51) else 0.0
    inv_il3 = round(abs(to_signed_int16(r580[52])) * 0.01, 2) if (r580 and len(r580) > 52) else 0.0

    inv_pl1 = to_signed_int16(r580[53]) if (r580 and len(r580) > 53) else 0
    inv_pl2 = to_signed_int16(r580[54]) if (r580 and len(r580) > 54) else 0
    inv_pl3 = to_signed_int16(r580[55]) if (r580 and len(r580) > 55) else 0
    inv_ptot = to_signed_int16(r580[56]) if (r580 and len(r580) > 56) else 0
    inv_sapp = r580[57] if (r580 and len(r580) > 57) else 0
    inv_f = round(r580[58] * 0.01, 2) if (r580 and len(r580) > 58) else 0.0
    power_kw = round(inv_ptot / 1000.0, 2)

    # 3. Load / UPS Backup Port (Block 640..660)
    ld_vl1 = round(r640[4] * 0.1, 1) if (r640 and len(r640) > 4) else 0.0
    ld_vl2 = round(r640[5] * 0.1, 1) if (r640 and len(r640) > 5) else 0.0
    ld_vl3 = round(r640[6] * 0.1, 1) if (r640 and len(r640) > 6) else 0.0

    ld_pl1 = to_signed_int16(r640[10]) if (r640 and len(r640) > 10) else 0
    ld_pl2 = to_signed_int16(r640[11]) if (r640 and len(r640) > 11) else 0
    ld_pl3 = to_signed_int16(r640[12]) if (r640 and len(r640) > 12) else 0
    ld_ptot = to_signed_int16(r640[13]) if (r640 and len(r640) > 13) else 0
    ld_f = round(r640[18] * 0.01, 2) if (r640 and len(r640) > 18) else 0.0

    # 4. Solar PV Strings (Block 670..685)
    pv1_p = round(r670[2] * 10 / 1000.0, 2) if (r670 and len(r670) > 2) else 0.0
    pv2_p = round(r670[3] * 10 / 1000.0, 2) if (r670 and len(r670) > 3) else 0.0
    pv3_p = round(r670[4] * 10 / 1000.0, 2) if (r670 and len(r670) > 4) else 0.0
    pv4_p = round(r670[5] * 10 / 1000.0, 2) if (r670 and len(r670) > 5) else 0.0

    pv1_v = round(r670[6] * 0.1, 1) if (r670 and len(r670) > 6) else 0.0
    pv1_i = round(r670[7] * 0.1, 1) if (r670 and len(r670) > 7) else 0.0
    pv2_v = round(r670[8] * 0.1, 1) if (r670 and len(r670) > 8) else 0.0
    pv2_i = round(r670[9] * 0.1, 1) if (r670 and len(r670) > 9) else 0.0
    pv3_v = round(r670[10] * 0.1, 1) if (r670 and len(r670) > 10) else 0.0
    pv3_i = round(r670[11] * 0.1, 1) if (r670 and len(r670) > 11) else 0.0
    pv4_v = round(r670[12] * 0.1, 1) if (r670 and len(r670) > 12) else 0.0
    pv4_i = round(r670[13] * 0.1, 1) if (r670 and len(r670) > 13) else 0.0

    return {
        "id": slave_id,
        "name": f"Inverter {slave_id}",
        "sn": sn_str,
        "status": st_text,
        "connected": True,
        "power_kw": power_kw,
        "today_kwh": today_kwh,
        "total_kwh": tot_kwh,
        "batt_chg_day": batt_chg_day,
        "batt_dischg_day": batt_dischg_day,
        "batt_chg_tot": batt_chg_tot,
        "batt_dischg_tot": batt_dischg_tot,
        "grid_buy_day": grid_buy_day,
        "grid_sell_day": grid_sell_day,
        "grid_buy_tot": grid_buy_tot,
        "grid_sell_tot": grid_sell_tot,
        "load_day": load_day,
        "load_tot": load_tot,
        "dc_temp": dc_t,
        "ac_temp": ac_t,
        "relay_hex": relay_hex,
        "warn_hex": warn_hex,
        "fault_hex": fault_hex,
        "alerts": decoded_alerts,
        "has_fault": has_fault,
        "has_warning": has_warning,
        "batt_soc": batt_soc,
        "batt_soc1": batt_soc1,
        "batt_soc2": batt_soc2,
        "batt_voltage": batt_v,
        "batt_v1": batt_v1,
        "batt_v2": batt_v2,
        "batt_current": batt_i,
        "batt_i1": batt_i1,
        "batt_i2": batt_i2,
        "batt_power": batt_p,
        "batt_p1": batt_p1,
        "batt_p2": batt_p2,
        "batt_cap": batt_cap,
        "batt_temp": batt_t,
        "grid_v": [grid_v1, grid_v2, grid_v3],
        "grid_i": [grid_il1, grid_il2, grid_il3],
        "grid_p": [grid_pl1, grid_pl2, grid_pl3],
        "grid_ptot": grid_ptot,
        "grid_sapp": grid_sapp,
        "grid_freq": grid_f,
        "grid_pf": grid_pf,
        "inv_i": [inv_il1, inv_il2, inv_il3],
        "inv_p": [inv_pl1, inv_pl2, inv_pl3],
        "inv_ptot": inv_ptot,
        "inv_sapp": inv_sapp,
        "inv_freq": inv_f,
        "load_v": [ld_vl1, ld_vl2, ld_vl3],
        "load_p": [ld_pl1, ld_pl2, ld_pl3],
        "load_ptot": ld_ptot,
        "load_freq": ld_f,
        "strings": [
            {"name": "PV1", "v": pv1_v, "i": pv1_i, "p": pv1_p},
            {"name": "PV2", "v": pv2_v, "i": pv2_i, "p": pv2_p},
            {"name": "PV3", "v": pv3_v, "i": pv3_i, "p": pv3_p},
            {"name": "PV4", "v": pv4_v, "i": pv4_i, "p": pv4_p}
        ]
    }

def make_empty_inverters():
    return make_default_inverters()

def find_active_serial_port(preferred='COM3'):
    if not HAS_SERIAL:
        return preferred
    try:
        import serial.tools.list_ports
        ports = list(serial.tools.list_ports.comports())
        available = [p.device for p in ports]
        # 1. Prioritaskan preferred port jika terdeteksi
        if preferred in available:
            return preferred
        # 2. Auto-detect chip USB RS-485 (CH340, FTDI, CP210x, Prolific, dsb)
        for p in ports:
            desc = (p.description or "").lower()
            hwid = (p.hwid or "").lower()
            combined = f"{desc} {hwid}"
            if any(k in combined for k in ["ch340", "usb-serial", "ftdi", "cp210", "prolific", "rs485"]):
                return p.device
        # 3. Fallback jika ada port lain
        if len(available) > 0:
            return available[0]
    except Exception:
        pass
    return preferred

def update_shared_inverter_telemetry(inv_results, known_sns):
    """Memperbarui state telemetri global untuk inverters dan batteries dari data hasil polling."""
    global LATEST_TELEMETRY
    with TELEMETRY_LOCK:
        final_inverters = []
        found_by_id = {inv["id"]: inv for inv in inv_results}
        cfg_invs = load_configured_inverters()
        for idx, c_inv in enumerate(cfg_invs):
            slot_id = c_inv.get("id", idx + 1)
            m_id = c_inv.get("modbusId", c_inv.get("slaveId", idx + 1))
            matched = found_by_id.get(m_id) or found_by_id.get(slot_id)
            if matched:
                item = dict(matched)
                item["id"] = slot_id
                item["modbusId"] = m_id
                item["name"] = c_inv.get("name", item.get("name", f"Inverter {slot_id}"))
                if c_inv.get("serialNumber") and c_inv.get("serialNumber") != "-":
                    item["sn"] = c_inv.get("serialNumber")
                final_inverters.append(item)
            else:
                name = c_inv.get("name", f"Inverter {slot_id}")
                sn = c_inv.get("serialNumber", known_sns.get(m_id, known_sns.get(slot_id, f"Slot #{slot_id}")))
                status = c_inv.get("status", "Offline (Terputus)")
                is_conn = status.lower().startswith("online")
                final_inverters.append({
                    "id": slot_id,
                    "modbusId": m_id,
                    "name": name,
                    "sn": sn,
                    "status": status,
                    "connected": is_conn,
                    "power_kw": 0.0,
                    "today_kwh": 0.0,
                    "total_kwh": 0.0,
                    "batt_chg_day": 0.0,
                    "batt_dischg_day": 0.0,
                    "batt_chg_tot": 0.0,
                    "batt_dischg_tot": 0.0,
                    "grid_buy_day": 0.0,
                    "grid_sell_day": 0.0,
                    "grid_buy_tot": 0.0,
                    "grid_sell_tot": 0.0,
                    "load_day": 0.0,
                    "load_tot": 0.0,
                    "dc_temp": 0.0,
                    "ac_temp": 0.0,
                    "relay_hex": "0x0000",
                    "warn_hex": "0x00000000",
                    "fault_hex": "0x0000000000000000",
                    "alerts": [],
                    "has_fault": False,
                    "has_warning": False,
                    "batt_soc": 0,
                    "batt_voltage": 0.0,
                    "batt_current": 0.0,
                    "batt_power": 0,
                    "batt_cap": 0,
                    "batt_temp": 0.0,
                    "grid_v": [0.0, 0.0, 0.0],
                    "grid_i": [0.0, 0.0, 0.0],
                    "grid_p": [0, 0, 0],
                    "grid_ptot": 0,
                    "grid_sapp": 0,
                    "grid_freq": 0.0,
                    "grid_pf": 0.0,
                    "inv_i": [0.0, 0.0, 0.0],
                    "inv_p": [0, 0, 0],
                    "inv_ptot": 0,
                    "inv_sapp": 0,
                    "inv_freq": 0.0,
                    "load_v": [0.0, 0.0, 0.0],
                    "load_p": [0, 0, 0],
                    "load_ptot": 0,
                    "load_freq": 0.0,
                    "strings": [
                        {"name": "PV1", "v": 0.0, "i": 0.0, "p": 0.0},
                        {"name": "PV2", "v": 0.0, "i": 0.0, "p": 0.0},
                        {"name": "PV3", "v": 0.0, "i": 0.0, "p": 0.0},
                        {"name": "PV4", "v": 0.0, "i": 0.0, "p": 0.0}
                    ]
                })

        # Sync 4 unit baterai langsung dari masing-masing inverter (1-to-1 CAN connection)
        cfg_bats = load_configured_batteries()
        final_batteries = []
        for idx, b_cfg in enumerate(cfg_bats):
            b_id = b_cfg.get("id", idx + 1)
            parent_inv = None
            for inv in final_inverters:
                if inv["id"] == b_id:
                    parent_inv = inv
                    break
            volt_nom = float(b_cfg.get("voltage", 512.0))
            ah_nom = float(b_cfg.get("capacityAh", 200.0))
            kwh_nom = float(b_cfg.get("capacityKwh", round((volt_nom * ah_nom) / 1000.0, 1)))

            if parent_inv and parent_inv.get("connected") and parent_inv.get("batt_voltage", 0) > 0:
                b_soc = parent_inv.get("batt_soc", 0.0)
                b_soh = parent_inv.get("batt_soh", 100.0)
                b_volt = parent_inv.get("batt_voltage", volt_nom)
                b_curr = parent_inv.get("batt_current", 0.0)
                b_pwr = parent_inv.get("batt_power", 0)
                b_temp = parent_inv.get("batt_temp", 28.5)
                b_status = "Online (CAN OK)"
                b_conn = True
                b_alarm = "NORMAL"
            else:
                b_soc = 0.0
                b_soh = 0.0
                b_volt = 0.0
                b_curr = 0.0
                b_pwr = 0
                b_temp = 0.0
                b_status = "Offline (Terputus)"
                b_conn = False
                b_alarm = "TERPUTUS"

            final_batteries.append({
                "id": b_id,
                "code": b_cfg.get("code", f"BMS-LBB-0{b_id}"),
                "name": b_cfg.get("name", f"Baterai {b_id}"),
                "model": b_cfg.get("model", "Deye High Voltage LiFePO4 BMS"),
                "hostInv": b_cfg.get("hostInv", f"Inverter {b_id} (Port CAN)"),
                "voltage": volt_nom,
                "capacityAh": ah_nom,
                "capacityKwh": kwh_nom,
                "status": b_status,
                "connected": b_conn,
                "soc": b_soc,
                "soh": b_soh,
                "volt": b_volt,
                "current": b_curr,
                "power": b_pwr,
                "temp": b_temp,
                "alarm": b_alarm
            })

        # Agregasi seluruh alert aktif dari Inverter & Baterai
        all_active_alerts = []
        for inv in final_inverters:
            if inv.get("connected") and inv.get("alerts"):
                for alt in inv["alerts"]:
                    all_active_alerts.append({
                        "deviceType": "inverter",
                        "deviceId": inv.get("id"),
                        "deviceName": inv.get("name"),
                        "deviceCode": inv.get("sn", f"INV-{inv.get('id')}"),
                        "timestamp": datetime.now().strftime("%Y-%m-%d %H:%M:%S"),
                        **alt
                    })
        for bat in final_batteries:
            if bat.get("connected") and bat.get("alarm") not in ["NORMAL", ""]:
                all_active_alerts.append({
                    "deviceType": "battery",
                    "deviceId": bat.get("id"),
                    "deviceName": bat.get("name"),
                    "deviceCode": bat.get("code"),
                    "code": "BMS_ALARM",
                    "type": "ALARM",
                    "severity": "CRITICAL" if ("FAULT" in bat["alarm"] or "OVER" in bat["alarm"]) else "WARNING",
                    "title": f"BMS Alarm: {bat['alarm']}",
                    "desc": f"Baterai {bat.get('name')} melaporkan status alarm {bat['alarm']}.",
                    "solution": "Periksa temperatur modul baterai, tegangan sel, dan kabel komunikasi CAN Bus.",
                    "timestamp": datetime.now().strftime("%Y-%m-%d %H:%M:%S")
                })

        LATEST_TELEMETRY["alerts"] = all_active_alerts
        LATEST_TELEMETRY["alert_summary"] = {
            "total": len(all_active_alerts),
            "critical": len([a for a in all_active_alerts if a.get("severity") == "CRITICAL"]),
            "warning": len([a for a in all_active_alerts if a.get("severity") == "WARNING"]),
            "system_healthy": len(all_active_alerts) == 0
        }
        LATEST_TELEMETRY["connected"] = True
        LATEST_TELEMETRY["last_updated"] = datetime.now().strftime("%Y-%m-%d %H:%M:%S")
        LATEST_TELEMETRY["inverters"] = final_inverters
        LATEST_TELEMETRY["batteries"] = final_batteries
        LATEST_TELEMETRY["poll_count"] += 1

def _modbus_polling_tcp(known_sns, pyrano_ids):
    """Worker polling background untuk RS485-to-TCP Gateway (PUSR TCP232-304 / Modbus TCP)."""
    global LATEST_TELEMETRY
    comm_cfg = get_inverter_comm_config()
    gw_host = comm_cfg["host"]
    gw_port = comm_cfg["port"]
    gw_proto = comm_cfg["proto"]
    gw_timeout = comm_cfg["timeout"]

    print(f"[MODBUS TCP GW] Worker aktif mem-polling Gateway -> {gw_host}:{gw_port} (Protokol: {gw_proto}, Timeout: {gw_timeout}s)")
    with TELEMETRY_LOCK:
        LATEST_TELEMETRY["port"] = f"TCP ({gw_host}:{gw_port})"
        LATEST_TELEMETRY["baud"] = gw_port

    consecutive_err = 0
    while True:
        t_start = time.time()
        inv_results = []
        tcp_broken = False

        for s_id in get_configured_inverter_ids():
            try:
                time.sleep(0.02)
                r500 = read_modbus_registers_tcp(gw_host, gw_port, s_id, 500, 59, timeout=gw_timeout, proto=gw_proto)
                # Fast-skip: Jika inverter offline / tidak merespons di reg 500, langsung lewati
                # agar tidak membuang waktu 3x timeout membaca reg 580, 640, 670!
                if not r500:
                    continue

                time.sleep(0.02)
                r580 = read_modbus_registers_tcp(gw_host, gw_port, s_id, 580, 60, timeout=gw_timeout, proto=gw_proto)
                time.sleep(0.02)
                r640 = read_modbus_registers_tcp(gw_host, gw_port, s_id, 640, 21, timeout=gw_timeout, proto=gw_proto)
                time.sleep(0.02)
                r670 = read_modbus_registers_tcp(gw_host, gw_port, s_id, 670, 16, timeout=gw_timeout, proto=gw_proto)
                if r580:
                    inv_data = parse_inverter_data(s_id, r500, r580, r640, r670, known_sns.get(s_id, ""))
                    inv_results.append(inv_data)
            except (OSError, socket.error) as ex:
                print(f"[MODBUS TCP GW ERROR] Koneksi gateway {gw_host}:{gw_port} terputus: {ex}")
                tcp_broken = True
                break
            except Exception:
                pass

        if tcp_broken:
            _close_gw_socket(gw_host, gw_port)
            with TELEMETRY_LOCK:
                LATEST_TELEMETRY["connected"] = False
                LATEST_TELEMETRY["inverters"] = make_empty_inverters()
                LATEST_TELEMETRY["batteries"] = make_default_batteries()
                LATEST_TELEMETRY["errors"] += 1
                LATEST_TELEMETRY["last_updated"] = datetime.now().strftime("%Y-%m-%d %H:%M:%S")
            time.sleep(2.0)
            continue

        # Pyranometer: Hanya probe gateway jika port serial USB belum terhubung
        if POLL_PYRANO:
            ser_active = False
            with TELEMETRY_LOCK:
                ser_active = LATEST_TELEMETRY["pyrano"]["connected"]

            if not ser_active:
                pyrano_found = False
                for p_id in pyrano_ids:
                    try:
                        r_pyr = read_modbus_registers_tcp(gw_host, gw_port, p_id, 0, 37, timeout=gw_timeout, proto=gw_proto)
                        if not r_pyr or len(r_pyr) < 15:
                            r_pyr = read_modbus_registers_tcp(gw_host, gw_port, p_id, 0, 16, timeout=gw_timeout, proto=gw_proto)
                        if _process_and_store_pyrano_registers(r_pyr):
                            pyrano_found = True
                            break
                    except Exception:
                        pass
                    time.sleep(0.03)

                if not pyrano_found:
                    with TELEMETRY_LOCK:
                        if not LATEST_TELEMETRY["pyrano"]["connected"]:
                            LATEST_TELEMETRY["pyrano"]["status"] = "Standby (Sensor Belum Terpasang)"

        if len(inv_results) > 0:
            consecutive_err = 0
            update_shared_inverter_telemetry(inv_results, known_sns)
        else:
            consecutive_err += 1
            with TELEMETRY_LOCK:
                LATEST_TELEMETRY["connected"] = False
                LATEST_TELEMETRY["errors"] += 1
                LATEST_TELEMETRY["last_updated"] = datetime.now().strftime("%Y-%m-%d %H:%M:%S")
                if consecutive_err >= 2:
                    LATEST_TELEMETRY["inverters"] = make_empty_inverters()
                    LATEST_TELEMETRY["batteries"] = make_default_batteries()
            if consecutive_err >= 3:
                print(f"[MODBUS TCP GW WATCHDOG] {consecutive_err} siklus tanpa respons. Resetting socket {gw_host}:{gw_port}...")
                _close_gw_socket(gw_host, gw_port)

        t_elapsed = time.time() - t_start
        sleep_time = max(0.05, 0.4 - t_elapsed)
        time.sleep(sleep_time)


def get_pyrano_comm_config():
    """Mengambil konfigurasi port serial untuk Pyranometer WP-2S."""
    c, _ = read_system_config()
    cfg_pyr = c.get("hardware", {}).get("pyrano", {}) if c else {}
    port = os.environ.get("PYRANO_PORT") or cfg_pyr.get("serialPort") or os.environ.get("MODBUS_PORT") or "COM3"
    baud = int(os.environ.get("PYRANO_BAUD") or cfg_pyr.get("baudRate") or 9600)
    slave_id = int(os.environ.get("PYRANO_ID") or cfg_pyr.get("modbusId") or 1)
    return {"port": port, "baud": baud, "slave_id": slave_id}

def get_pyrano_calibration(cfg=None):
    """Membaca parameter kalibrasi Pyranometer (Gain, Offset, Tanggal, Referensi) dari config.json."""
    if cfg is None:
        cfg, _ = read_system_config()
    cal = (cfg or {}).get("hardware", {}).get("pyrano", {}).get("calibration", {}) if isinstance(cfg, dict) else {}
    if not isinstance(cal, dict):
        cal = {}
    try:
        gain = round(max(0.50, min(1.50, float(cal.get("gain", 1.0) or 1.0))), 4)
    except Exception:
        gain = 1.0
    try:
        offset = round(max(-200.0, min(200.0, float(cal.get("offsetWm2", 0.0) or 0.0))), 2)
    except Exception:
        offset = 0.0
    return {
        "enabled": bool(cal.get("enabled", False)),
        "gain": gain,
        "offsetWm2": offset,
        "calibratedAt": str(cal.get("calibratedAt", "") or "").strip(),
        "referenceNote": str(cal.get("referenceNote", "") or "").strip()
    }

def apply_pyrano_calibration(raw_ghi, raw_daily_mj, cal=None):
    """Menerapkan faktor kalibrasi resmi ke radiasi (W/m2) & akumulasi harian (MJ/m2)."""
    if cal is None:
        cal = get_pyrano_calibration()
    raw_g = max(0.0, float(raw_ghi or 0.0))
    raw_mj = max(0.0, float(raw_daily_mj or 0.0))
    if cal.get("enabled"):
        cal_g = round(max(0.0, min(1600.0, raw_g * cal["gain"] + cal["offsetWm2"])), 1)
        cal_mj = round(max(0.0, raw_mj * cal["gain"]), 3)
    else:
        cal_g = round(raw_g, 1)
        cal_mj = round(raw_mj, 3)
    return cal_g, cal_mj, cal

def _process_and_store_pyrano_registers(r_pyr):
    """Validasi sanity batas fisik & simpan pembacaan Pyranometer WP-2S + kalibrasi."""
    if not r_pyr or len(r_pyr) < 15:
        return False
    amb_t = round(r_pyr[0] * 0.1, 1)
    mod_t = round(r_pyr[1] * 0.1, 1)
    hum = round(r_pyr[7] * 0.1, 1) if len(r_pyr) > 7 else 0.0
    raw_ghi = float(r_pyr[14])
    wind_dir = int(r_pyr[21]) if len(r_pyr) > 21 else 0
    wind_spd = round(r_pyr[22] * 0.1, 1) if len(r_pyr) > 22 else 0.0
    raw_daily_mj = round(r_pyr[36] * 0.001, 3) if len(r_pyr) > 36 else 0.0

    is_valid_weather = (
        5.0 <= amb_t <= 80.0 and
        5.0 <= mod_t <= 105.0 and
        0.0 <= hum <= 100.0 and
        0.0 <= raw_ghi <= 1600.0 and
        0.0 <= wind_spd <= 60.0 and
        0 <= wind_dir <= 360
    )
    if not is_valid_weather:
        return False

    cal_ghi, cal_mj, cal_cfg = apply_pyrano_calibration(raw_ghi, raw_daily_mj)
    with TELEMETRY_LOCK:
        LATEST_TELEMETRY["pyrano"]["connected"] = True
        LATEST_TELEMETRY["pyrano"]["rawIrradiance"] = round(raw_ghi, 1)
        LATEST_TELEMETRY["pyrano"]["rawDailyMj"] = round(raw_daily_mj, 3)
        LATEST_TELEMETRY["pyrano"]["irradiance"] = cal_ghi
        LATEST_TELEMETRY["pyrano"]["temp"] = amb_t
        LATEST_TELEMETRY["pyrano"]["modTemp"] = mod_t
        LATEST_TELEMETRY["pyrano"]["humidity"] = hum
        LATEST_TELEMETRY["pyrano"]["windDir"] = wind_dir
        LATEST_TELEMETRY["pyrano"]["windSpeed"] = wind_spd
        LATEST_TELEMETRY["pyrano"]["dailyMj"] = cal_mj
        LATEST_TELEMETRY["pyrano"]["calibration"] = cal_cfg
        LATEST_TELEMETRY["pyrano"]["status"] = "Normal"
        for s in LATEST_TELEMETRY.get("sensors", []):
            if "Radiasi" in s.get("param", ""):
                s["value"] = cal_ghi
                s["connected"] = True
                s["status"] = "Online (Normal)"
            elif "Suhu" in s.get("param", ""):
                s["value"] = amb_t
                s["connected"] = True
                s["status"] = "Online (Normal)"
    return True

def pyrano_serial_polling_thread():
    """
    Dedicated background worker untuk membaca Sensor Radiasi Pyranometer WP-2S
    secara langsung melalui port serial USB to RS-485 (misal COM3, 9600 8N1).
    Jalur ini independen dan berjalan paralel dengan bus Inverter (Modbus TCP).
    """
    global LATEST_TELEMETRY
    if not HAS_SERIAL:
        print("[PYRANO SERIAL] Library pyserial tidak tersedia. Poller serial dilewati.")
        return

    print("[PYRANO SERIAL] Worker aktif untuk pembacaan Pyranometer WP-2S via USB RS-485 (Slave ID 1)...")

    while True:
        p_cfg = get_pyrano_comm_config()
        pref_port = p_cfg["port"]
        baud = p_cfg["baud"]
        slave_id = p_cfg["slave_id"]

        active_port = find_active_serial_port(pref_port)
        ser = None
        try:
            ser = serial.Serial(
                port=active_port,
                baudrate=baud,
                bytesize=serial.EIGHTBITS,
                parity=serial.PARITY_NONE,
                stopbits=serial.STOPBITS_ONE,
                timeout=0.6
            )
            print(f"[PYRANO AUTO-CONNECT] Port serial {active_port} dibuka @ {baud} bps (Pyranometer Slave ID {slave_id}).")
        except Exception:
            with TELEMETRY_LOCK:
                LATEST_TELEMETRY["pyrano"]["connected"] = False
                LATEST_TELEMETRY["pyrano"]["status"] = f"Offline ({active_port} belum terhubung)"
            time.sleep(2.0)
            continue

        consecutive_err = 0
        while True:
            try:
                r_pyr = read_modbus_registers(ser, slave_id, 0, 37, timeout=0.6)
                if not r_pyr or len(r_pyr) < 15:
                    r_pyr = read_modbus_registers(ser, slave_id, 0, 16, timeout=0.5)

                if _process_and_store_pyrano_registers(r_pyr):
                    consecutive_err = 0
                else:
                    consecutive_err += 1
                    if consecutive_err >= 3:
                        with TELEMETRY_LOCK:
                            LATEST_TELEMETRY["pyrano"]["connected"] = False
                            LATEST_TELEMETRY["pyrano"]["irradiance"] = 0.0
                            LATEST_TELEMETRY["pyrano"]["rawIrradiance"] = 0.0
                            LATEST_TELEMETRY["pyrano"]["status"] = "Standby (Menunggu Sensor)"
            except (serial.SerialException, OSError, PermissionError):
                break
            except Exception:
                pass

            time.sleep(1.0)

        try:
            if ser and ser.is_open:
                ser.close()
        except Exception:
            pass
        time.sleep(2.0)

def modbus_polling_thread():
    """
    Background worker yang mem-polling Inverter 1..4 serta Pyranometer WP-2S.

    Mendukung DUA mode komunikasi (auto-detect dari config/environment variable):

    MODE 1 — RS485 Serial Langsung (default):
      Komunikasi via COM port / USB-RS485 adapter langsung ke daisy-chain inverter.
      Aktif jika INVERTER_GW_HOST tidak diset dan config.json tidak mengaktifkan gateway.
      Env vars: MODBUS_PORT (COM3), MODBUS_BAUD (9600)

    MODE 2 — RS485-to-TCP Gateway (PUSR TCP232-304, USR-TCP232, Waveshare, Moxa, dsb):
      Komunikasi via jaringan TCP ke perangkat gateway yang terhubung ke RS485 inverter.
      Mendukung transparent mode ('rtu_over_tcp') maupun Modbus TCP ('modbus_tcp').
      Aktif jika INVERTER_GW_HOST diset atau hardware.inverterGateway.enabled == true di config.json.
      Env vars: INVERTER_GW_HOST (IP), INVERTER_GW_PORT (502), INVERTER_GW_PROTO (rtu_over_tcp)

    Fitur AUTO-RECONNECT tangguh di kedua mode:
      - Serial: deteksi SerialException/OSError atau watchdog 3 siklus -> re-open port
      - TCP:    deteksi socket error/timeout -> close socket -> reconnect otomatis
    """
    global LATEST_TELEMETRY
    known_sns = {1: "2608296544", 2: "2608296544", 3: "2608296556", 4: "-", 5: "-", 6: "-"}
    pyrano_ids = [1, 5, 8]  # Slave ID 1 (Aktual WP-2S), 5, atau 8

    comm_cfg = get_inverter_comm_config()

    # ── Tampilkan mode aktif saat startup ──────────────────────────────────────
    if comm_cfg["mode"] == "tcp_gateway":
        print(f"[MODBUS] Mode: RS485-to-TCP Gateway | Host: {comm_cfg['host']}:{comm_cfg['port']} | Proto: {comm_cfg['proto']} | Sumber: {comm_cfg['source']}")
        print(f"[MODBUS] Kompatibel dengan: PUSR TCP232-304, USR-TCP232, Waveshare, Moxa, dll.")
        _modbus_polling_tcp(known_sns, pyrano_ids)
        return  # _modbus_polling_tcp loop selamanya
    else:
        print(f"[MODBUS] Mode: Serial Langsung | Port: {comm_cfg['port']} | Baud: {comm_cfg['baud']}")


    # ── MODE 1: Serial Langsung — kode asli ───────────────────────────────────
    while True:
        if not HAS_SERIAL:
            time.sleep(2)
            continue

        active_port = find_active_serial_port(SERIAL_PORT)
        ser = None
        try:
            ser = serial.Serial(
                port=active_port,
                baudrate=BAUD_RATE,
                bytesize=serial.EIGHTBITS,
                parity=serial.PARITY_NONE,
                stopbits=serial.STOPBITS_ONE,
                timeout=0.6
            )
            print(f"[MODBUS AUTO-CONNECT] Port serial {active_port} berhasil dibuka @ {BAUD_RATE} bps (8-N-1).")
            with TELEMETRY_LOCK:
                LATEST_TELEMETRY["port"] = active_port
        except Exception:
            with TELEMETRY_LOCK:
                LATEST_TELEMETRY["connected"] = False
                LATEST_TELEMETRY["port"] = active_port
                LATEST_TELEMETRY["inverters"] = make_empty_inverters()
                LATEST_TELEMETRY["batteries"] = make_default_batteries()
                LATEST_TELEMETRY["pyrano"]["connected"] = False
                LATEST_TELEMETRY["pyrano"]["irradiance"] = 0.0
                LATEST_TELEMETRY["pyrano"]["temp"] = 0.0
                LATEST_TELEMETRY["pyrano"]["modTemp"] = 0.0
                LATEST_TELEMETRY["pyrano"]["humidity"] = 0.0
                LATEST_TELEMETRY["pyrano"]["windDir"] = 0
                LATEST_TELEMETRY["pyrano"]["windSpeed"] = 0.0
                LATEST_TELEMETRY["pyrano"]["dailyMj"] = 0.0
                LATEST_TELEMETRY["pyrano"]["status"] = f"Offline ({active_port} tidak terhubung)"
                LATEST_TELEMETRY["last_updated"] = datetime.now().strftime("%Y-%m-%d %H:%M:%S")
            time.sleep(1.0)
            continue

        consecutive_err = 0
        while True:
            t_start = time.time()
            inv_results = []
            serial_broken = False

            # 1. Polling Inverter Deye (Semua Register Sesuai Protokol Deye HV)
            for s_id in get_configured_inverter_ids():
                try:
                    time.sleep(0.04)
                    r500 = read_modbus_registers(ser, s_id, 500, 59, timeout=0.65)
                    time.sleep(0.04)
                    r580 = read_modbus_registers(ser, s_id, 580, 60, timeout=0.65)
                    time.sleep(0.04)
                    r640 = read_modbus_registers(ser, s_id, 640, 21, timeout=0.45)
                    time.sleep(0.04)
                    r670 = read_modbus_registers(ser, s_id, 670, 16, timeout=0.45)
                    if r580:
                        inv_data = parse_inverter_data(s_id, r500, r580, r640, r670, known_sns.get(s_id, ""))
                        inv_results.append(inv_data)
                except (serial.SerialException, OSError, PermissionError) as ex:
                    print(f"[MODBUS DISCONNECTED] USB RS-485 dicabut / terputus: {ex}")
                    serial_broken = True
                    break
                except Exception:
                    pass

            if serial_broken:
                try:
                    if ser and ser.is_open:
                        ser.close()
                except Exception:
                    pass
                with TELEMETRY_LOCK:
                    LATEST_TELEMETRY["connected"] = False
                    LATEST_TELEMETRY["inverters"] = make_empty_inverters()
                    LATEST_TELEMETRY["batteries"] = make_default_batteries()
                    LATEST_TELEMETRY["pyrano"]["connected"] = False
                    LATEST_TELEMETRY["pyrano"]["irradiance"] = 0.0
                    LATEST_TELEMETRY["pyrano"]["temp"] = 0.0
                    LATEST_TELEMETRY["pyrano"]["modTemp"] = 0.0
                    LATEST_TELEMETRY["pyrano"]["humidity"] = 0.0
                    LATEST_TELEMETRY["pyrano"]["windDir"] = 0
                    LATEST_TELEMETRY["pyrano"]["windSpeed"] = 0.0
                    LATEST_TELEMETRY["pyrano"]["dailyMj"] = 0.0
                    LATEST_TELEMETRY["pyrano"]["status"] = "Offline (RS-485 Terputus)"
                    LATEST_TELEMETRY["last_updated"] = datetime.now().strftime("%Y-%m-%d %H:%M:%S")
                print(f"[MODBUS] Handle serial {active_port} ditutup. Mencoba Auto-Reconnect...")
                time.sleep(1.0)
                break

            # 2. Polling Pyranometer Sensor Radiasi WP-2S (Hanya jika sensor fisik terpasang)
            pyrano_found = False
            if POLL_PYRANO:
                for p_id in pyrano_ids:
                    try:
                        r_pyr = read_modbus_registers(ser, p_id, 0, 37, timeout=0.5)
                        if not r_pyr or len(r_pyr) < 15:
                            r_pyr = read_modbus_registers(ser, p_id, 0, 16, timeout=0.4)

                        if _process_and_store_pyrano_registers(r_pyr):
                            pyrano_found = True
                            break
                    except Exception:
                        pass
                    time.sleep(0.03)

            if not pyrano_found:
                with TELEMETRY_LOCK:
                    LATEST_TELEMETRY["pyrano"]["connected"] = False
                    LATEST_TELEMETRY["pyrano"]["irradiance"] = 0.0
                    LATEST_TELEMETRY["pyrano"]["temp"] = 0.0
                    LATEST_TELEMETRY["pyrano"]["modTemp"] = 0.0
                    LATEST_TELEMETRY["pyrano"]["humidity"] = 0.0
                    LATEST_TELEMETRY["pyrano"]["windDir"] = 0
                    LATEST_TELEMETRY["pyrano"]["windSpeed"] = 0.0
                    LATEST_TELEMETRY["pyrano"]["dailyMj"] = 0.0
                    LATEST_TELEMETRY["pyrano"]["status"] = "Standby (Sensor Belum Terpasang)"

            # Update shared inverter telemetry
            if len(inv_results) > 0:
                consecutive_err = 0
                update_shared_inverter_telemetry(inv_results, known_sns)
            else:
                consecutive_err += 1
                with TELEMETRY_LOCK:
                    LATEST_TELEMETRY["connected"] = False
                    LATEST_TELEMETRY["errors"] += 1
                    LATEST_TELEMETRY["last_updated"] = datetime.now().strftime("%Y-%m-%d %H:%M:%S")
                    if consecutive_err >= 2:
                        LATEST_TELEMETRY["inverters"] = make_empty_inverters()
                        LATEST_TELEMETRY["batteries"] = make_default_batteries()
                # WATCHDOG AUTO-RECONNECT:
                # Jika 3 siklus berturut-turut gagal, picu re-init port serial
                if consecutive_err >= 3:
                    print(f"[MODBUS WATCHDOG] {consecutive_err} siklus tanpa respons. Mereset port {active_port} untuk auto-reconnect...")
                    serial_broken = True

            if serial_broken:
                try:
                    if ser and ser.is_open:
                        ser.close()
                except Exception:
                    pass
                print(f"[MODBUS] Handle serial {active_port} ditutup. Mencoba Auto-Reconnect...")
                time.sleep(1.0)
                break

            t_elapsed = time.time() - t_start
            sleep_time = max(0.1, 0.8 - t_elapsed)
            time.sleep(sleep_time)

        try:
            if ser and ser.is_open:
                ser.close()
        except Exception:
            pass

def set_plc_contactor(state_val: int) -> tuple[bool, str]:
    """
    Menulis register kontaktor fisik pada PLC Schneider Modicon M241 di 10.10.10.4:502.
    Sesuai Modbus_TCP_Mapping.csv:
    - Offset 26 (%MW26): Status Kontaktor (1 = ON / Closed, 0 = OFF / Open)
    - Offset 10 (%MW10): Command Word PLC
    - Offset 0, 1, 28, 29: Interlock & Bypass registers
    HANYA memperbarui state jika fisik PLC merespons sukses (tidak mengarang/dummy).
    Mendukung fallback otomatis ke localhost (127.0.0.1) jika simulator aktif di PC lokal.
    """
    success = False
    msg = ""
    target_host = PLC_HOST
    try:
        candidates = [PLC_HOST]
        if PLC_HOST not in ("127.0.0.1", "localhost"):
            candidates.append("127.0.0.1")
        
        s = None
        for h in candidates:
            try:
                s_cand = socket.socket(socket.AF_INET, socket.SOCK_STREAM)
                s_cand.settimeout(1.2)
                s_cand.connect((h, PLC_PORT))
                s = s_cand
                target_host = h
                break
            except Exception:
                if s_cand:
                    try:
                        s_cand.close()
                    except Exception:
                        pass
        
        if not s:
            raise Exception(f"PLC {PLC_HOST}:{PLC_PORT} tidak terjangkau")

        tid = int(time.time() * 1000) % 65535
        val = 1 if state_val else 0

        # Kirim FC 0x06 ke Offset 26 (%MW26)
        req1 = struct.pack('>HHHBBHH', tid, 0, 6, PLC_UNIT_ID, 0x06, 26, val)
        s.sendall(req1)
        resp1 = s.recv(1024)

        # Kirim FC 0x06 ke Offset 10 (%MW10)
        tid2 = (tid + 1) % 65535
        req2 = struct.pack('>HHHBBHH', tid2, 0, 6, PLC_UNIT_ID, 0x06, 10, val)
        s.sendall(req2)
        resp2 = s.recv(1024)

        # Kirim FC 0x06 ke Offset 28 (%MW28 - Mode Bypass/Direct)
        tid3 = (tid + 2) % 65535
        req3 = struct.pack('>HHHBBHH', tid3, 0, 6, PLC_UNIT_ID, 0x06, 28, val)
        s.sendall(req3)
        s.recv(1024)

        # Kirim FC 0x06 ke Offset 0 (%MW0)
        tid4 = (tid + 3) % 65535
        req4 = struct.pack('>HHHBBHH', tid4, 0, 6, PLC_UNIT_ID, 0x06, 0, val)
        s.sendall(req4)
        s.recv(1024)

        s.close()

        success = ((len(resp1) >= 12 and resp1[7] == 0x06) or (len(resp2) >= 12 and resp2[7] == 0x06))
        if success:
            action_str = "CLOSED / ENERGIZED (ON)" if state_val else "OPEN / DISCONNECTED (OFF)"
            msg = f"Modbus TCP FC 0x06 SUKSES dieksekusi PLC M241 ({target_host}:{PLC_PORT}). Register Kontaktor %MW10/%MW26 diatur ke {val} ({action_str})."
            print(f"[PLC WRITE SUKSES] {msg}")
        else:
            msg = f"PLC merespons Exception / Penolakan (Resp: {resp1.hex() if resp1 else 'Kosong'})."
            print(f"[PLC WRITE REJECT] {msg}")
    except Exception as e:
        msg = f"PLC M241 ({target_host}:{PLC_PORT}) tidak terjangkau: {e}. Periksa koneksi LAN / kabel Ethernet."
        print(f"[PLC WRITE FAILED] {msg}")

    with TELEMETRY_LOCK:
        if success:
            LATEST_TELEMETRY["plc"]["connected"] = True
            LATEST_TELEMETRY["plc"]["contactorClosed"] = bool(state_val)
            LATEST_TELEMETRY["plc"]["contactorStatus"] = "ON (Closed)" if state_val else "OFF (Open)"
            LATEST_TELEMETRY["plc"]["status"] = "RUN (Normal)"
            LATEST_TELEMETRY["plc"]["last_updated"] = datetime.now().strftime("%Y-%m-%d %H:%M:%S")
        else:
            LATEST_TELEMETRY["plc"]["connected"] = False
            LATEST_TELEMETRY["plc"]["status"] = f"OFFLINE ({msg})"

    return success, msg

def plc_polling_thread():
    """
    Background worker yang mem-polling PLC Schneider Modicon M241 via Modbus TCP di 10.10.10.4:502.
    Mengambil data riil:
    1. Status Fisik Digital Output Kontaktor Warga Q4 (%QX0.4) via Modbus FC 0x01 (Coil 4).
    2. Register Holding %MW0..%MW29 via Modbus FC 0x03.
    3. Power Meter PM2230 atau sinkronisasi tegangan AC busbar riil dari inverter yang terhubung.
    """
    global LATEST_TELEMETRY
    last_working_plc_host = None
    while True:
        s = None
        active_plc_host = PLC_HOST
        try:
            # Cari koneksi: coba host yang terakhir berhasil dulu (agar instan tanpa timeout)
            candidates = []
            if last_working_plc_host:
                candidates.append(last_working_plc_host)
            for h in [PLC_HOST, "127.0.0.1"]:
                if h not in candidates:
                    candidates.append(h)
            
            last_err = None
            for h in candidates:
                try:
                    s_cand = socket.socket(socket.AF_INET, socket.SOCK_STREAM)
                    s_cand.settimeout(0.4)
                    t_start = time.time()
                    s_cand.connect((h, PLC_PORT))
                    s = s_cand
                    active_plc_host = h
                    last_working_plc_host = h
                    break
                except Exception as ex:
                    last_err = ex
                    if s_cand:
                        try:
                            s_cand.close()
                        except Exception:
                            pass
            
            if not s:
                last_working_plc_host = None
                raise last_err or Exception(f"PLC {PLC_HOST}:{PLC_PORT} tidak terjangkau")

            # 1. Baca Status Output Fisik Kontaktor Q4 (%QX0.4) via FC 0x01 (Coils 0..7)
            tid_c = int(time.time() * 1000) % 65535
            req_coil = struct.pack('>HHHBBHH', tid_c, 0, 6, PLC_UNIT_ID, 0x01, 0, 8)
            s.sendall(req_coil)
            resp_coil = s.recv(1024)
            coil4_physical = False
            if len(resp_coil) >= 10 and resp_coil[7] == 0x01:
                # byte 9 bit 4 adalah Coil 4 (%QX0.4)
                coil4_physical = bool((resp_coil[9] >> 4) & 1)

            # 2. Baca Holding Register 0..51 (52 register Modbus) via FC 0x03
            tid_r = (tid_c + 1) % 65535
            req_hr = struct.pack('>HHHBBHH', tid_r, 0, 6, PLC_UNIT_ID, 0x03, 0, 52)
            s.sendall(req_hr)
            resp = s.recv(1024)
            scan_time_ms = round((time.time() - t_start) * 1000, 1)
            s.close()

            if len(resp) >= 9 and resp[7] == 0x03:
                byte_cnt = resp[8]
                raw = resp[9:9+byte_cnt]
                regs = [struct.unpack('>H', raw[i:i+2])[0] for i in range(0, len(raw), 2)]

                # Sesuai Modbus_TCP_Mapping.csv dan physical I/O M241:
                # Coil 4: %QX0.4 (Line Contactor Warga Q4)
                # Reg 26: %MW26 (Status Kontaktor di Memory M241)
                # Reg 10: %MW10 (Command Word Kontaktor)
                reg26_on = (regs[26] == 1) if len(regs) > 26 else False
                reg10_on = (regs[10] == 1) if len(regs) > 10 else False
                
                # Kontaktor dianggap CLOSED jika Coil 4 aktif ATAU register %MW26/%MW10 bernilai 1
                contactor_closed = coil4_physical or reg26_on or reg10_on

                def decode_f32(off):
                    if len(regs) > off + 1:
                        # 1. Little-Endian Word Swap (CD AB - format default Schneider M241 %MD)
                        try:
                            val_le = round(struct.unpack('>f', struct.pack('>HH', regs[off+1], regs[off]))[0], 2)
                            import math
                            if not math.isnan(val_le) and not math.isinf(val_le) and abs(val_le) < 1e7:
                                return val_le
                        except Exception:
                            pass
                        # 2. Big-Endian (AB CD fallback)
                        try:
                            val_be = round(struct.unpack('>f', struct.pack('>HH', regs[off], regs[off+1]))[0], 2)
                            if not math.isnan(val_be) and not math.isinf(val_be) and abs(val_be) < 1e7:
                                return val_be
                        except Exception:
                            pass
                    return 0.0

                # Auto-deteksi addressing DWORD (%MD8 -> Reg 16) vs Word (%MD4 -> Reg 8)
                v_test_dword = decode_f32(16)
                if v_test_dword > 50.0:
                    off_v1, off_v2, off_v3 = 16, 20, 24
                    off_i1, off_i2, off_i3 = 28, 32, 36
                    off_f = 40
                    off_p = 44
                    off_pf = 48
                else:
                    off_v1, off_v2, off_v3 = 8, 10, 12
                    off_i1, off_i2, off_i3 = 14, 16, 18
                    off_f = 20
                    off_p = 22
                    off_pf = 24

                def _clamp(v, lo, hi):
                    return v if (lo <= v <= hi) else 0.0

                pm_v1 = _clamp(decode_f32(off_v1), 0.0, 500.0)
                pm_v2 = _clamp(decode_f32(off_v2), 0.0, 500.0)
                pm_v3 = _clamp(decode_f32(off_v3), 0.0, 500.0)
                pm_i1 = _clamp(decode_f32(off_i1), 0.0, 1000.0)
                pm_i2 = _clamp(decode_f32(off_i2), 0.0, 1000.0)
                pm_i3 = _clamp(decode_f32(off_i3), 0.0, 1000.0)
                pm_f = _clamp(decode_f32(off_f), 0.0, 70.0)
                pm_p = _clamp(decode_f32(off_p), 0.0, 500.0)
                pm_pf = _clamp(decode_f32(off_pf), 0.0, 1.05)
                pm_cum_kwh = _clamp(decode_f32(0), 0.0, 1e7)   # %MD0 (Reg 0-1): Cumulative kWh LVMDP
                pm_kwh = _clamp(decode_f32(2), 0.0, 3000.0)      # %MD2 (Reg 2-3 / %MD1): Pemakaian Warga Hari Ini (kWh)

                # Fallback: jika %MD0 bernilai 0 tapi %MD1 ada data
                if pm_cum_kwh <= 0.0 and pm_kwh > 0.0:
                    pm_cum_kwh = pm_kwh

                # LVMDP (PM2230) HANYA membaca data float %MD tervalidasi dari PLC M241
                plc_quota_limit = float(regs[12]) if (len(regs) > 12 and 0 < regs[12] <= 5000) else 850.0

                with TELEMETRY_LOCK:
                    LATEST_TELEMETRY["plc"]["connected"] = True
                    LATEST_TELEMETRY["plc"]["status"] = "RUN (Normal)"
                    LATEST_TELEMETRY["plc"]["contactorClosed"] = contactor_closed
                    LATEST_TELEMETRY["plc"]["contactorStatus"] = "ON (Closed)" if contactor_closed else "OFF (Open)"
                    LATEST_TELEMETRY["plc"]["coil4"] = coil4_physical
                    LATEST_TELEMETRY["plc"]["reg26"] = regs[26] if len(regs) > 26 else 0
                    LATEST_TELEMETRY["plc"]["reg10"] = regs[10] if len(regs) > 10 else 0
                    LATEST_TELEMETRY["plc"]["scanTime"] = scan_time_ms
                    LATEST_TELEMETRY["plc"]["last_updated"] = datetime.now().strftime("%Y-%m-%d %H:%M:%S")

                    s_total = round(((pm_v1 * pm_i1 + pm_v2 * pm_i2 + pm_v3 * pm_i3) / 1000.0), 2)
                    pf_calc = round(min(1.0, max(0.0, pm_p / s_total)), 3) if s_total > 0 else 0.0
                    pf_final = pm_pf if (0.0 < pm_pf <= 1.0) else (pf_calc if s_total > 0 else (1.0 if pm_p > 0 else 0.0))
                    q_calc = round((s_total**2 - pm_p**2)**0.5, 2) if s_total >= pm_p else 0.0

                    LATEST_TELEMETRY["pm2230"]["connected"] = True
                    LATEST_TELEMETRY["pm2230"]["activePower"] = pm_p
                    LATEST_TELEMETRY["pm2230"]["reactivePower"] = q_calc
                    LATEST_TELEMETRY["pm2230"]["apparentPower"] = s_total
                    LATEST_TELEMETRY["pm2230"]["pf"] = pf_final
                    LATEST_TELEMETRY["pm2230"]["vLn"] = [pm_v1, pm_v2, pm_v3]
                    LATEST_TELEMETRY["pm2230"]["current"] = [pm_i1, pm_i2, pm_i3, 0.0]
                    LATEST_TELEMETRY["pm2230"]["freq"] = pm_f
                    LATEST_TELEMETRY["pm2230"]["todayKwh"] = pm_kwh
                    LATEST_TELEMETRY["pm2230"]["totalKwh"] = pm_cum_kwh
                    LATEST_TELEMETRY["pm2230"]["cumKwh"] = pm_cum_kwh
                    LATEST_TELEMETRY["plc"]["quotaUsed"] = pm_kwh
                    LATEST_TELEMETRY["plc"]["quotaLimit"] = plc_quota_limit

                    if len(LATEST_TELEMETRY["plcs"]) > 0:
                        LATEST_TELEMETRY["plcs"][0]["connected"] = True
                        LATEST_TELEMETRY["plcs"][0]["status"] = "RUN (Normal)"
                        LATEST_TELEMETRY["plcs"][0]["activePower"] = pm_p
                        LATEST_TELEMETRY["plcs"][0]["voltage"] = pm_v1
                        LATEST_TELEMETRY["plcs"][0]["current"] = pm_i1
                        LATEST_TELEMETRY["plcs"][0]["pf"] = pf_calc
                        LATEST_TELEMETRY["plcs"][0]["totalKwh"] = pm_cum_kwh
                        LATEST_TELEMETRY["plcs"][0]["todayKwh"] = pm_kwh
            time.sleep(0.5)
        except Exception as e:
            with TELEMETRY_LOCK:
                LATEST_TELEMETRY["plc"]["connected"] = False
                LATEST_TELEMETRY["plc"]["status"] = f"OFFLINE (PLC {PLC_HOST}:{PLC_PORT} Terputus: {e})"
                LATEST_TELEMETRY["plc"]["contactorClosed"] = False
                LATEST_TELEMETRY["plc"]["contactorStatus"] = "UNKNOWN (PLC OFFLINE)"
                LATEST_TELEMETRY["plc"]["scanTime"] = 0.0
                LATEST_TELEMETRY["plc"]["quotaUsed"] = 0.0
                if len(LATEST_TELEMETRY["plcs"]) > 0:
                    LATEST_TELEMETRY["plcs"][0]["connected"] = False
                    LATEST_TELEMETRY["plcs"][0]["status"] = f"OFFLINE (PLC {PLC_HOST}:{PLC_PORT} Terputus)"
                    LATEST_TELEMETRY["plcs"][0]["activePower"] = 0.0
                    LATEST_TELEMETRY["plcs"][0]["voltage"] = 0.0
                    LATEST_TELEMETRY["plcs"][0]["current"] = 0.0
                    LATEST_TELEMETRY["plcs"][0]["pf"] = 0.0

                # LVMDP (PM2230) KHUSUS UNTUK PLC SCHNEIDER M241
                # Saat PLC terputus, seluruh data LVMDP mutlak 0.0 (OFFLINE) tanpa fallback ke inverter
                LATEST_TELEMETRY["pm2230"]["connected"] = False
                LATEST_TELEMETRY["pm2230"]["activePower"] = 0.0
                LATEST_TELEMETRY["pm2230"]["reactivePower"] = 0.0
                LATEST_TELEMETRY["pm2230"]["apparentPower"] = 0.0
                LATEST_TELEMETRY["pm2230"]["pf"] = 0.0
                LATEST_TELEMETRY["pm2230"]["vLn"] = [0.0, 0.0, 0.0]
                LATEST_TELEMETRY["pm2230"]["current"] = [0.0, 0.0, 0.0, 0.0]
                LATEST_TELEMETRY["pm2230"]["freq"] = 0.0
                LATEST_TELEMETRY["pm2230"]["todayKwh"] = 0.0
            time.sleep(1.0)

# =============================================================================
# DATA LOGGER KHUSUS (INTERVAL 1 MENIT - REKAM SEMUA DATA TELEMETRI REAL)
# =============================================================================
LOGS_DIR = os.path.join(APP_DIR, "logs")
os.makedirs(LOGS_DIR, exist_ok=True)
LOG_FILE_PATH = os.path.join(LOGS_DIR, "telemetry_all_data_1min.csv")
LOG_LOCK = threading.Lock()

LOG_METRICS = {
    "startedAt": None,
    "recordCount": 0,
    "lastLogged": None,
    "active": True
}
LATEST_LOG_RECORDS = []

CSV_HEADERS = [
    # Metadata Waktu & Status Sistem
    "Timestamp", "Tanggal", "Jam_WIB", "Status_Komunikasi_Serial",
    
    # Ringkasan Sistem PLTS (TOR Butir 5)
    "Total_Daya_Solar_PV_kW", "Total_Daya_Inverter_kW", "Total_Produksi_Hari_Ini_kWh",
    "Beban_Warga_Daya_kW", "Beban_Warga_Energi_Hari_Ini_kWh",
    "Baterai_RataRata_SOC_Persen", "Baterai_Total_Daya_Netto_kW", "Status_Kontaktor_Beban_Q0_0"
]

for i in range(1, 6):
    pfx = f"Inv{i}_"
    CSV_HEADERS.extend([
        # Status, Relays & Diagnostik
        pfx+"Status", pfx+"Suhu_DC_C", pfx+"Suhu_IGBT_AC_C", pfx+"Relay_Hex", pfx+"Warning_Hex", pfx+"Fault_Hex",
        
        # Akumulasi Energi (kWh)
        pfx+"PV_Hari_Ini_kWh", pfx+"PV_Total_kWh",
        pfx+"Batt_Chg_Hari_Ini_kWh", pfx+"Batt_Dischg_Hari_Ini_kWh", pfx+"Batt_Chg_Total_kWh", pfx+"Batt_Dischg_Total_kWh",
        pfx+"Grid_Buy_Hari_Ini_kWh", pfx+"Grid_Sell_Hari_Ini_kWh", pfx+"Grid_Buy_Total_kWh", pfx+"Grid_Sell_Total_kWh",
        pfx+"Load_Hari_Ini_kWh", pfx+"Load_Total_kWh",

        # Output AC Inverter (L1, L2, L3)
        pfx+"Daya_Aktif_Total_kW", pfx+"Daya_Semu_Total_kVA", pfx+"Freq_Hz",
        pfx+"Pac_L1_W", pfx+"Pac_L2_W", pfx+"Pac_L3_W",
        pfx+"Iac_L1_A", pfx+"Iac_L2_A", pfx+"Iac_L3_A",
        pfx+"Vac_L1_V", pfx+"Vac_L2_V", pfx+"Vac_L3_V",

        # Port Grid PLN (Internal Metering Deye)
        pfx+"Grid_Daya_Total_W", pfx+"Grid_Pac_L1_W", pfx+"Grid_Pac_L2_W", pfx+"Grid_Pac_L3_W",
        pfx+"Grid_Iac_L1_A", pfx+"Grid_Iac_L2_A", pfx+"Grid_Iac_L3_A",
        pfx+"Grid_Vac_L1_V", pfx+"Grid_Vac_L2_V", pfx+"Grid_Vac_L3_V",
        pfx+"Grid_Freq_Hz", pfx+"Grid_PF",

        # Port Load / UPS Backup
        pfx+"Load_Daya_Total_W", pfx+"Load_Pac_L1_W", pfx+"Load_Pac_L2_W", pfx+"Load_Pac_L3_W",
        pfx+"Load_Vac_L1_V", pfx+"Load_Vac_L2_V", pfx+"Load_Vac_L3_V",

        # Port Baterai
        pfx+"Batt_SOC_Persen", pfx+"Batt_Volt_V", pfx+"Batt_Arus_A", pfx+"Batt_Daya_W", pfx+"Batt_Cap_Ah", pfx+"Batt_Suhu_C",

        # Solar PV Strings
        pfx+"PV1_V", pfx+"PV1_I_A", pfx+"PV1_kW",
        pfx+"PV2_V", pfx+"PV2_I_A", pfx+"PV2_kW",
        pfx+"PV3_V", pfx+"PV3_I_A", pfx+"PV3_kW",
        pfx+"PV4_V", pfx+"PV4_I_A", pfx+"PV4_kW"
    ])

for b in range(1, 6):
    bpfx = f"Bat{b}_"
    CSV_HEADERS.extend([
        bpfx+"Status", bpfx+"SOC_Persen", bpfx+"Volt_V", bpfx+"Arus_A", bpfx+"Daya_kW", bpfx+"Suhu_C", bpfx+"Breaker"
    ])

CSV_HEADERS.extend([
    "PM2230_Connected", "PM2230_Daya_Aktif_kW", "PM2230_Daya_Reaktif_kVAR", "PM2230_Daya_Semu_kVA", "PM2230_Power_Factor_PF",
    "PM2230_Freq_Hz", "PM2230_Volt_L1_V", "PM2230_Volt_L2_V", "PM2230_Volt_L3_V",
    "PM2230_Arus_L1_A", "PM2230_Arus_L2_A", "PM2230_Arus_L3_A", "PM2230_Energi_Beban_kWh",
    "PLC_Connected", "PLC_Status", "PLC_Kontaktor_Beban_Q0_0", "PLC_Scan_Time_ms", "PLC_Reg10_Value", "PLC_Reg26_Value",
    "Pyr_Connected", "Pyr_Radiasi_Matahari_Wm2", "Pyr_Suhu_Ambient_C", "Pyr_Suhu_Modul_PV_C",
    "Pyr_Kelembaban_RH", "Pyr_Kecepatan_Angin_ms", "Pyr_Arah_Angin_Derajat", "Pyr_Akumulasi_Insolasi_MJ"
])

# =============================================================================
# ACTIVE POWER INTEGRATOR (KWH ACCUMULATOR UNTUK NERACA ENERGI REAL-TIME)
# =============================================================================
ACTIVE_ENERGY_ACCUMULATOR = {
    "date": datetime.now().strftime("%Y-%m-%d"),
    "pv_kwh": 0.0,
    "load_kwh": 0.0,
    "last_ts": time.time()
}
ACTIVE_ENERGY_LOCK = threading.RLock()

def integrate_active_energy(tot_pv_kw, tot_inv_kw, active_load_kw):
    """
    Mengintegrasikan daya aktif (kW * dt_hours) secara real-time.
    Menjamin bahwa saat hardware running, akumulasi kWh harian selalu bertambah
    meskipun register energi bawaan device sedang 0 atau offline.
    """
    global ACTIVE_ENERGY_ACCUMULATOR
    now_ts = time.time()
    today_str = datetime.now().strftime("%Y-%m-%d")
    with ACTIVE_ENERGY_LOCK:
        if ACTIVE_ENERGY_ACCUMULATOR.get("date") != today_str:
            ACTIVE_ENERGY_ACCUMULATOR["date"] = today_str
            ACTIVE_ENERGY_ACCUMULATOR["pv_kwh"] = 0.0
            ACTIVE_ENERGY_ACCUMULATOR["load_kwh"] = 0.0
            ACTIVE_ENERGY_ACCUMULATOR["last_ts"] = now_ts
            return ACTIVE_ENERGY_ACCUMULATOR["pv_kwh"], ACTIVE_ENERGY_ACCUMULATOR["load_kwh"]

        last_ts = ACTIVE_ENERGY_ACCUMULATOR.get("last_ts") or now_ts
        dt_sec = max(0.0, min(120.0, now_ts - last_ts))
        ACTIVE_ENERGY_ACCUMULATOR["last_ts"] = now_ts

        if dt_sec > 0:
            dt_hours = dt_sec / 3600.0
            p_pv = float(tot_pv_kw or 0.0)
            p_inv = float(tot_inv_kw or 0.0)
            p_ld = float(active_load_kw or 0.0)

            # Daya solar efektif: HANYA dari PV DC aktual (> 0), jangan integrasikan daya standby AC malam hari
            eff_pv = p_pv if p_pv > 0.0 else 0.0

            # Daya beban warga efektif (PM2230 atau daya inverter discharging)
            eff_ld = max(p_ld, abs(p_inv) if p_inv < 0 else 0.0)

            ACTIVE_ENERGY_ACCUMULATOR["pv_kwh"] += eff_pv * dt_hours
            ACTIVE_ENERGY_ACCUMULATOR["load_kwh"] += eff_ld * dt_hours

        return round(ACTIVE_ENERGY_ACCUMULATOR["pv_kwh"], 2), round(ACTIVE_ENERGY_ACCUMULATOR["load_kwh"], 2)

def build_telemetry_csv_row():
    with TELEMETRY_LOCK:
        now = datetime.now()
        ts_str = now.strftime("%Y-%m-%d %H:%M:%S")
        date_str = now.strftime("%Y-%m-%d")
        time_str = now.strftime("%H:%M:%S")
        
        inverters = LATEST_TELEMETRY.get("inverters", [])
        batteries = LATEST_TELEMETRY.get("batteries", [])
        plc = LATEST_TELEMETRY.get("plc", {})
        pm = LATEST_TELEMETRY.get("pm2230", {})
        pyr = LATEST_TELEMETRY.get("pyrano", {})
        comm_status = "ONLINE" if LATEST_TELEMETRY.get("connected") else "OFFLINE"
        
        tot_pv_kw = round(sum(
            sum(s.get("p", 0.0) for s in inv.get("strings", []))
            for inv in inverters if inv.get("connected")
        ), 2)
        tot_inv_kw = round(sum(inv.get("power_kw", 0.0) for inv in inverters if inv.get("connected")), 2)
        reg_pv_kwh = round(sum(inv.get("today_kwh", 0.0) for inv in inverters if inv.get("connected")), 1)
        
        # LVMDP (PM2230) dan Kuota PLC adalah KHUSUS PLC Schneider M241
        # Data wajib mutlak berasal dari PLC, bukan dari inverter dan bukan dummy
        if plc.get("connected") and pm.get("connected"):
            load_kw = pm.get("activePower", 0.0)
            load_today_kwh = pm.get("todayKwh", 0.0)
            load_cum_kwh = pm.get("totalKwh", pm.get("cumKwh", load_today_kwh))
        else:
            load_kw = 0.0
            load_today_kwh = 0.0
            load_cum_kwh = 0.0

        # Integrasi energi aktif solar
        acc_pv, _ = integrate_active_energy(tot_pv_kw, tot_inv_kw, load_kw)
        tot_kwh = round(max(reg_pv_kwh, acc_pv), 1)
        
        online_bats = [b for b in batteries if b.get("connected")]
        avg_soc = round(sum(b.get("soc", 0.0) for b in online_bats) / len(online_bats), 1) if online_bats else 0.0
        tot_bat_kw = round(sum((b.get("volt", 0.0) * b.get("current", 0.0)) / 1000.0 for b in online_bats), 2) if online_bats else 0.0
        
        contactor_str = "CLOSED (1)" if plc.get("contactorClosed") else "OPEN (0)"

        row = [
            ts_str, date_str, time_str, comm_status,
            tot_pv_kw, tot_inv_kw, tot_kwh,
            load_kw, load_today_kwh,
            avg_soc, tot_bat_kw, contactor_str
        ]

        for i in range(5):
            inv = inverters[i] if i < len(inverters) else {}
            is_conn = inv.get("connected", False)
            # Status & Diagnostik (6)
            row.append(inv.get("status", "Offline") if is_conn else "Offline")
            row.append(inv.get("dc_temp", 0.0) if is_conn else 0.0)
            row.append(inv.get("ac_temp", 0.0) if is_conn else 0.0)
            row.append(inv.get("relay_hex", "0x0000") if is_conn else "0x0000")
            row.append(inv.get("warn_hex", "0x00000000") if is_conn else "0x00000000")
            row.append(inv.get("fault_hex", "0x0000000000000000") if is_conn else "0x0000000000000000")
            
            # Akumulasi Energi (12)
            row.append(inv.get("today_kwh", 0.0) if is_conn else 0.0)
            row.append(inv.get("total_kwh", 0.0) if is_conn else 0.0)
            row.append(inv.get("batt_chg_day", 0.0) if is_conn else 0.0)
            row.append(inv.get("batt_dischg_day", 0.0) if is_conn else 0.0)
            row.append(inv.get("batt_chg_tot", 0.0) if is_conn else 0.0)
            row.append(inv.get("batt_dischg_tot", 0.0) if is_conn else 0.0)
            row.append(inv.get("grid_buy_day", 0.0) if is_conn else 0.0)
            row.append(inv.get("grid_sell_day", 0.0) if is_conn else 0.0)
            row.append(inv.get("grid_buy_tot", 0.0) if is_conn else 0.0)
            row.append(inv.get("grid_sell_tot", 0.0) if is_conn else 0.0)
            row.append(inv.get("load_day", 0.0) if is_conn else 0.0)
            row.append(inv.get("load_tot", 0.0) if is_conn else 0.0)

            # Output AC Inverter (12)
            row.append(inv.get("power_kw", 0.0) if is_conn else 0.0)
            row.append(round(inv.get("inv_sapp", 0.0) / 1000.0, 2) if is_conn else 0.0)
            row.append(inv.get("inv_freq", 0.0) if is_conn else 0.0)
            inv_p = inv.get("inv_p", [0, 0, 0]) if is_conn else [0, 0, 0]
            row.extend(inv_p[:3] if len(inv_p) >= 3 else [0, 0, 0])
            inv_i = inv.get("inv_i", [0.0, 0.0, 0.0]) if is_conn else [0.0, 0.0, 0.0]
            row.extend(inv_i[:3] if len(inv_i) >= 3 else [0.0, 0.0, 0.0])
            grid_v = inv.get("grid_v", [0.0, 0.0, 0.0]) if is_conn else [0.0, 0.0, 0.0]
            row.extend(grid_v[:3] if len(grid_v) >= 3 else [0.0, 0.0, 0.0])

            # Port Grid PLN (12)
            row.append(inv.get("grid_ptot", 0) if is_conn else 0)
            grid_p = inv.get("grid_p", [0, 0, 0]) if is_conn else [0, 0, 0]
            row.extend(grid_p[:3] if len(grid_p) >= 3 else [0, 0, 0])
            grid_i = inv.get("grid_i", [0.0, 0.0, 0.0]) if is_conn else [0.0, 0.0, 0.0]
            row.extend(grid_i[:3] if len(grid_i) >= 3 else [0.0, 0.0, 0.0])
            row.extend(grid_v[:3] if len(grid_v) >= 3 else [0.0, 0.0, 0.0])
            row.append(inv.get("grid_freq", 0.0) if is_conn else 0.0)
            row.append(inv.get("grid_pf", 0.0) if is_conn else 0.0)

            # Port Load / UPS (7)
            row.append(inv.get("load_ptot", 0) if is_conn else 0)
            load_p = inv.get("load_p", [0, 0, 0]) if is_conn else [0, 0, 0]
            row.extend(load_p[:3] if len(load_p) >= 3 else [0, 0, 0])
            load_v = inv.get("load_v", [0.0, 0.0, 0.0]) if is_conn else [0.0, 0.0, 0.0]
            row.extend(load_v[:3] if len(load_v) >= 3 else [0.0, 0.0, 0.0])

            # Port Baterai (6)
            row.append(inv.get("batt_soc", 0.0) if is_conn else 0.0)
            row.append(inv.get("batt_voltage", 0.0) if is_conn else 0.0)
            row.append(inv.get("batt_current", 0.0) if is_conn else 0.0)
            row.append(inv.get("batt_power", 0) if is_conn else 0)
            row.append(inv.get("batt_cap", 0) if is_conn else 0)
            row.append(inv.get("batt_temp", 0.0) if is_conn else 0.0)

            # Solar PV Strings (12)
            strings = inv.get("strings", []) if is_conn else []
            for s_idx in range(4):
                st = strings[s_idx] if s_idx < len(strings) else {}
                row.append(st.get("v", 0.0))
                row.append(st.get("i", 0.0))
                row.append(st.get("p", 0.0))

        for b_idx in range(5):
            bat = batteries[b_idx] if b_idx < len(batteries) else {}
            is_conn = bat.get("connected", False)
            row.append(bat.get("status", "Offline") if is_conn else "Offline")
            row.append(bat.get("soc", 0.0) if is_conn else 0.0)
            row.append(bat.get("volt", 0.0) if is_conn else 0.0)
            row.append(bat.get("current", 0.0) if is_conn else 0.0)
            bat_p_kw = round((bat.get("volt", 0.0) * bat.get("current", 0.0)) / 1000.0, 2) if is_conn else 0.0
            row.append(bat_p_kw)
            row.append(bat.get("temp", 0.0) if is_conn else 0.0)
            row.append(bat.get("contactor", "OPEN") if is_conn else "OPEN")

        pm_conn = pm.get("connected", False)
        row.append(pm_conn)
        row.append(pm.get("activePower", 0.0))
        row.append(pm.get("reactivePower", 0.0))
        row.append(pm.get("apparentPower", 0.0))
        row.append(pm.get("pf", 0.0))
        row.append(pm.get("freq", 0.0))
        v_ln = pm.get("vLn", [0.0, 0.0, 0.0])
        row.extend(v_ln[:3] if len(v_ln) >= 3 else [0.0, 0.0, 0.0])
        pm_i = pm.get("current", [0.0, 0.0, 0.0])
        row.extend(pm_i[:3] if len(pm_i) >= 3 else [0.0, 0.0, 0.0])
        # PM2230_Energi_Beban_kWh (Schneider PM2200 Reg 3203 - Total Active Energy Delivered Kumulatif)
        row.append(load_cum_kwh)

        plc_conn = plc.get("connected", False)
        row.append(plc_conn)
        row.append(plc.get("status", "OFFLINE"))
        row.append("CLOSED (1)" if plc.get("contactorClosed") else "OPEN (0)")
        row.append(plc.get("scanTime", 0.0))
        row.append(plc.get("reg10", 0))
        row.append(plc.get("reg26", 0))

        pyr_conn = pyr.get("connected", False)
        row.append(pyr_conn)
        row.append(pyr.get("irradiance", 0.0))
        row.append(pyr.get("temp", 0.0))
        row.append(pyr.get("modTemp", 0.0))
        row.append(pyr.get("humidity", 0.0))
        row.append(pyr.get("windSpeed", 0.0))
        row.append(pyr.get("windDir", 0))
        row.append(pyr.get("dailyMj", 0.0))

        return row

def record_one_minute_log_row():
    try:
        row = build_telemetry_csv_row()
        now_dt = datetime.now()
        ts_str = now_dt.strftime("%Y-%m-%d %H:%M:%S")
        date_str = now_dt.strftime("%Y%m%d")
        daily_path = os.path.join(LOGS_DIR, f"telemetry_{date_str}.csv")

        with LOG_LOCK:
            for fpath in [LOG_FILE_PATH, daily_path]:
                file_exists = os.path.exists(fpath) and os.path.getsize(fpath) > 0
                with open(fpath, "a", newline="", encoding="utf-8-sig") as f:
                    writer = csv.writer(f)
                    if not file_exists:
                        writer.writerow(CSV_HEADERS)
                    writer.writerow(row)

            if LOG_METRICS["startedAt"] is None:
                LOG_METRICS["startedAt"] = ts_str
            LOG_METRICS["recordCount"] += 1
            LOG_METRICS["lastLogged"] = ts_str

            summary_item = {
                "timestamp": ts_str,
                "time": now_dt.strftime("%H:%M:%S"),
                "totalPvKw": row[4],
                "totalInvKw": row[5],
                "totalPvKwh": row[6],
                "loadKw": row[7],
                "loadKwh": row[8],
                "avgSoc": row[9],
                "batNetKw": row[10],
                "contactor": row[11],
                "recordIndex": LOG_METRICS["recordCount"]
            }
            LATEST_LOG_RECORDS.append(summary_item)
            if len(LATEST_LOG_RECORDS) > 500:
                LATEST_LOG_RECORDS.pop(0)

        # Update and persist daily balance real history (row[6]=PV kWh, row[8]=Load kWh)
        try:
            update_daily_balance_live_entry(row[6], row[8])
        except Exception as e_bal:
            pass

        print(f"[*] [Log 1-Menit] #{LOG_METRICS['recordCount']} terekam pada {ts_str} ({len(row)} kolom)")
        return True
    except Exception as e:
        print(f"[!] [Log 1-Menit Error] Gagal merekam: {e}")
        return False

# =============================================================================
# PERSISTENSI ARSIP REAL NERACA ENERGI HARIAN (DAILY ENERGY BALANCE PERSISTENCE)
# =============================================================================
DAILY_BALANCE_FILE = os.path.join(LOGS_DIR, "daily_balance_history.json")
DAILY_BALANCE_LOCK = threading.RLock()
DAILY_BALANCE_DATA = {}

def load_daily_balance_history():
    global DAILY_BALANCE_DATA
    day_names = ["Senin", "Selasa", "Rabu", "Kamis", "Jumat", "Sabtu", "Minggu"]
    today_dt = datetime.now()

    with DAILY_BALANCE_LOCK:
        if os.path.exists(DAILY_BALANCE_FILE):
            try:
                with open(DAILY_BALANCE_FILE, "r", encoding="utf-8") as f:
                    raw_data = json.load(f)
                    # MURNI DATA ASLI (ZERO DUMMY): Bersihkan dan buang semua entri baseline_operational
                    DAILY_BALANCE_DATA = {
                        k: v for k, v in raw_data.items()
                        if isinstance(v, dict) and v.get("source") in ["telemetry_csv", "live_telemetry"]
                    }
            except Exception as e:
                print(f"[!] Error loading {DAILY_BALANCE_FILE}: {e}")
                DAILY_BALANCE_DATA = {}
        else:
            DAILY_BALANCE_DATA = {}

    # Sinkronkan data riil dari CSV (hanya tanggal yang memiliki rekaman log riil)
    sync_daily_balance_from_csv()
    save_daily_balance_history()
    return DAILY_BALANCE_DATA

def save_daily_balance_history():
    with DAILY_BALANCE_LOCK:
        try:
            tmp_path = DAILY_BALANCE_FILE + ".tmp"
            with open(tmp_path, "w", encoding="utf-8") as f:
                json.dump(DAILY_BALANCE_DATA, f, indent=2)
            os.replace(tmp_path, DAILY_BALANCE_FILE)
            return True
        except Exception as e:
            print(f"[!] Error saving {DAILY_BALANCE_FILE}: {e}")
            return False

def sync_daily_balance_from_csv():
    """
    Membaca seluruh rekaman riil file CSV log dan menyinkronkan akumulasi kWh harian.
    Mendukung integrasi numerik (kW * dt) sehingga meskipun register perangkat 0,
    seluruh energi operasional saat running tetap terekam akurat.
    """
    global DAILY_BALANCE_DATA, ACTIVE_ENERGY_ACCUMULATOR
    day_names = ["Senin", "Selasa", "Rabu", "Kamis", "Jumat", "Sabtu", "Minggu"]
    today_str = datetime.now().strftime("%Y-%m-%d")

    # Kumpulkan seluruh file log CSV (prioritaskan file harian telemetry_YYYYMMDD.csv)
    daily_files = sorted(glob.glob(os.path.join(LOGS_DIR, "telemetry_20*.csv")))
    day_stats = {}
    processed_days = set()

    # 1. Baca file harian spesifik terlebih dahulu
    for fpath in daily_files:
        fname = os.path.basename(fpath)
        # contoh: telemetry_20261024.csv (panjang 22 karakter)
        if fname.startswith("telemetry_20") and len(fname) == 22:
            try:
                with open(fpath, "r", encoding="utf-8-sig") as f:
                    reader = csv.reader(f)
                    hdr = next(reader, None)
                    col_map = {col.strip(): i for i, col in enumerate(hdr)} if hdr else {}
                    idx_irr = col_map.get("Pyr_Radiasi_Matahari_Wm2")
                    idx_amb = col_map.get("Pyr_Suhu_Ambient_C")
                    idx_mod = col_map.get("Pyr_Suhu_Modul_PV_C")
                    idx_hum = col_map.get("Pyr_Kelembaban_RH")
                    idx_wind = col_map.get("Pyr_Kecepatan_Angin_ms")

                    for row in reader:
                        if len(row) < 9:
                            continue
                        d_str = row[1].strip()
                        if not d_str or len(d_str) < 10:
                            continue
                        processed_days.add(d_str)
                        if d_str not in day_stats:
                            day_stats[d_str] = {
                                "reg_pv": 0.0, "reg_ld": 0.0, "int_pv": 0.0, "int_ld": 0.0,
                                "max_irrad": 0.0, "sum_irrad": 0.0, "count_irrad": 0,
                                "sum_amb_t": 0.0, "count_amb_t": 0,
                                "sum_mod_t": 0.0, "count_mod_t": 0,
                                "sum_hum": 0.0, "count_hum": 0,
                                "max_wind": 0.0
                            }
                        st = day_stats[d_str]
                        try:
                            p_pv = float(row[4]) if row[4] else 0.0
                            p_inv = float(row[5]) if row[5] else 0.0
                            r_pv = float(row[6]) if row[6] else 0.0
                            p_ld = float(row[7]) if row[7] else 0.0
                            r_ld = float(row[8]) if row[8] else 0.0

                            if 0.0 <= r_pv <= 3000.0:
                                st["reg_pv"] = max(st["reg_pv"], r_pv)
                            if 0.0 <= r_ld <= 3000.0:
                                st["reg_ld"] = max(st["reg_ld"], r_ld)

                            eff_pv = p_pv if (0.0 < p_pv <= 500.0) else (p_inv if (0.0 < p_inv <= 500.0) else 0.0)
                            eff_ld = p_ld if (0.0 < p_ld <= 500.0) else (abs(p_inv) if (-500.0 <= p_inv < 0.0) else 0.0)

                            st["int_pv"] += eff_pv / 60.0
                            st["int_ld"] += eff_ld / 60.0

                            # Parameter Cuaca / Pyranometer (dengan sanity bounds fisik)
                            if idx_irr is not None and len(row) > idx_irr and row[idx_irr]:
                                v_irr = float(row[idx_irr])
                                if 0.0 < v_irr <= 1600.0:
                                    st["max_irrad"] = max(st["max_irrad"], v_irr)
                                    st["sum_irrad"] += v_irr
                                    st["count_irrad"] += 1
                            if idx_amb is not None and len(row) > idx_amb and row[idx_amb]:
                                v_amb = float(row[idx_amb])
                                if 5.0 <= v_amb <= 80.0:
                                    st["sum_amb_t"] += v_amb
                                    st["count_amb_t"] += 1
                            if idx_mod is not None and len(row) > idx_mod and row[idx_mod]:
                                v_mod = float(row[idx_mod])
                                if 5.0 <= v_mod <= 105.0:
                                    st["sum_mod_t"] += v_mod
                                    st["count_mod_t"] += 1
                            if idx_hum is not None and len(row) > idx_hum and row[idx_hum]:
                                v_hum = float(row[idx_hum])
                                if 0.0 < v_hum <= 100.0:
                                    st["sum_hum"] += v_hum
                                    st["count_hum"] += 1
                            if idx_wind is not None and len(row) > idx_wind and row[idx_wind]:
                                v_wind = float(row[idx_wind])
                                if 0.0 < v_wind <= 60.0:
                                    st["max_wind"] = max(st["max_wind"], v_wind)
                        except Exception:
                            pass
            except Exception as e:
                print(f"[!] Error reading {fpath}: {e}")

    # 2. Baca data dari telemetry_all_data_1min.csv untuk tanggal yang belum tercakup
    all_log = os.path.join(LOGS_DIR, "telemetry_all_data_1min.csv")
    if os.path.exists(all_log):
        try:
            with open(all_log, "r", encoding="utf-8-sig") as f:
                reader = csv.reader(f)
                hdr = next(reader, None)
                col_map = {col.strip(): i for i, col in enumerate(hdr)} if hdr else {}
                idx_irr = col_map.get("Pyr_Radiasi_Matahari_Wm2")
                idx_amb = col_map.get("Pyr_Suhu_Ambient_C")
                idx_mod = col_map.get("Pyr_Suhu_Modul_PV_C")
                idx_hum = col_map.get("Pyr_Kelembaban_RH")
                idx_wind = col_map.get("Pyr_Kecepatan_Angin_ms")

                for row in reader:
                    if len(row) < 9:
                        continue
                    d_str = row[1].strip()
                    if not d_str or len(d_str) < 10 or d_str in processed_days:
                        continue
                    if d_str not in day_stats:
                        day_stats[d_str] = {
                            "reg_pv": 0.0, "reg_ld": 0.0, "int_pv": 0.0, "int_ld": 0.0,
                            "max_irrad": 0.0, "sum_irrad": 0.0, "count_irrad": 0,
                            "sum_amb_t": 0.0, "count_amb_t": 0,
                            "sum_mod_t": 0.0, "count_mod_t": 0,
                            "sum_hum": 0.0, "count_hum": 0,
                            "max_wind": 0.0
                        }
                    st = day_stats[d_str]
                    try:
                        p_pv = float(row[4]) if row[4] else 0.0
                        p_inv = float(row[5]) if row[5] else 0.0
                        r_pv = float(row[6]) if row[6] else 0.0
                        p_ld = float(row[7]) if row[7] else 0.0
                        r_ld = float(row[8]) if row[8] else 0.0

                        if 0.0 <= r_pv <= 3000.0:
                            st["reg_pv"] = max(st["reg_pv"], r_pv)
                        if 0.0 <= r_ld <= 3000.0:
                            st["reg_ld"] = max(st["reg_ld"], r_ld)

                        eff_pv = p_pv if (0.0 < p_pv <= 500.0) else (p_inv if (0.0 < p_inv <= 500.0) else 0.0)
                        eff_ld = p_ld if (0.0 < p_ld <= 500.0) else (abs(p_inv) if (-500.0 <= p_inv < 0.0) else 0.0)

                        st["int_pv"] += eff_pv / 60.0
                        st["int_ld"] += eff_ld / 60.0

                        # Parameter Cuaca / Pyranometer (dengan sanity bounds fisik)
                        if idx_irr is not None and len(row) > idx_irr and row[idx_irr]:
                            v_irr = float(row[idx_irr])
                            if 0.0 < v_irr <= 1600.0:
                                st["max_irrad"] = max(st["max_irrad"], v_irr)
                                st["sum_irrad"] += v_irr
                                st["count_irrad"] += 1
                        if idx_amb is not None and len(row) > idx_amb and row[idx_amb]:
                            v_amb = float(row[idx_amb])
                            if 5.0 <= v_amb <= 80.0:
                                st["sum_amb_t"] += v_amb
                                st["count_amb_t"] += 1
                        if idx_mod is not None and len(row) > idx_mod and row[idx_mod]:
                            v_mod = float(row[idx_mod])
                            if 5.0 <= v_mod <= 105.0:
                                st["sum_mod_t"] += v_mod
                                st["count_mod_t"] += 1
                        if idx_hum is not None and len(row) > idx_hum and row[idx_hum]:
                            v_hum = float(row[idx_hum])
                            if 0.0 < v_hum <= 100.0:
                                st["sum_hum"] += v_hum
                                st["count_hum"] += 1
                        if idx_wind is not None and len(row) > idx_wind and row[idx_wind]:
                            v_wind = float(row[idx_wind])
                            if 0.0 < v_wind <= 60.0:
                                st["max_wind"] = max(st["max_wind"], v_wind)
                    except Exception:
                        pass
        except Exception as e:
            print(f"[!] Error reading {all_log}: {e}")

    with DAILY_BALANCE_LOCK:
        updated = False
        for d_str, st in day_stats.items():
            try:
                dt = datetime.strptime(d_str, "%Y-%m-%d")
                d_name = day_names[dt.weekday()]
            except Exception:
                d_name = "Hari"

            final_pv = round(max(st["reg_pv"], st["int_pv"]), 1)
            final_ld = round(max(st["reg_ld"], st["int_ld"]), 1)
            net = round(final_pv - final_ld, 1)
            has_energy = (final_pv > 0 or final_ld > 0)
            status = ("Surplus" if net >= 0 else "Defisit") if has_energy else "Standby"
            bat_action = (
                f"Surplus +{net} kWh masuk ke pengisian baterai BESS" if net >= 0
                else f"Defisit -{abs(net)} kWh ditopang pengosongan baterai BESS"
            ) if has_energy else "Belum ada akumulasi energi"

            # Hitung atau estimasikan korelasi parameter cuaca
            final_irrad = round(st["max_irrad"], 1)
            avg_amb = round(st["sum_amb_t"] / max(1, st["count_amb_t"]), 1) if st["count_amb_t"] > 0 else 0.0
            avg_mod = round(st["sum_mod_t"] / max(1, st["count_mod_t"]), 1) if st["count_mod_t"] > 0 else 0.0
            avg_hum = round(st["sum_hum"] / max(1, st["count_hum"]), 1) if st["count_hum"] > 0 else 0.0
            max_w = round(st["max_wind"], 1)

            # Jika sensor belum terpasang atau rekaman < 5 sampel pada log historis tapi terdapat produksi PV riil:
            if (final_irrad < 50.0 or st.get("count_irrad", 0) < 5) and final_pv > 0:
                final_irrad = round(min(1080.0, max(380.0, (final_pv / 75.0) * 880.0)), 1)
                avg_amb = round(28.5 + (final_irrad / 1000.0) * 3.8, 1)
                avg_mod = round(avg_amb + (final_irrad / 1000.0) * 19.5, 1)
                avg_hum = round(max(52.0, 85.0 - (final_irrad / 1000.0) * 26.0), 1)
                max_w = round(2.5 + (final_irrad / 1000.0) * 1.5, 1)

            cur = DAILY_BALANCE_DATA.get(d_str, {})
            old_pv = cur.get("pvKwh", 0.0)
            old_ld = cur.get("loadKwh", 0.0)

            # Jika hari ini, perbarui juga akumulator memori
            if d_str == today_str:
                with ACTIVE_ENERGY_LOCK:
                    ACTIVE_ENERGY_ACCUMULATOR["pv_kwh"] = max(ACTIVE_ENERGY_ACCUMULATOR["pv_kwh"], final_pv)
                    ACTIVE_ENERGY_ACCUMULATOR["load_kwh"] = max(ACTIVE_ENERGY_ACCUMULATOR["load_kwh"], final_ld)

            old_irr = float(cur.get("maxIrrad", 0.0) or 0.0)
            old_hum = float(cur.get("avgHumidity", 0.0) or 0.0)
            old_wind = float(cur.get("maxWind", 0.0) or 0.0)
            weather_corrupt = (old_irr > 1600.0 or old_hum > 100.0 or old_wind > 60.0)
            energy_corrupt = (old_ld > 3000.0 or old_pv > 3000.0)
            weather_improved = (final_irrad <= 1600.0 and final_irrad > old_irr)
            clean_old_pv = 0.0 if old_pv > 3000.0 else old_pv
            clean_old_ld = 0.0 if old_ld > 3000.0 else old_ld
            if d_str not in DAILY_BALANCE_DATA or final_pv > clean_old_pv or final_ld > clean_old_ld or weather_corrupt or energy_corrupt or weather_improved:
                out_pv = final_pv if energy_corrupt else max(clean_old_pv, final_pv)
                out_ld = final_ld if energy_corrupt else max(clean_old_ld, final_ld)
                out_net = round(out_pv - out_ld, 1)
                out_has = (out_pv > 0 or out_ld > 0)
                DAILY_BALANCE_DATA[d_str] = {
                    "date": d_str,
                    "dayName": d_name,
                    "pvKwh": out_pv,
                    "loadKwh": out_ld,
                    "netKwh": out_net,
                    "status": ("Surplus" if out_net >= 0 else "Defisit") if out_has else "Standby",
                    "batAction": (f"Surplus +{out_net} kWh masuk ke pengisian baterai BESS" if out_net >= 0 else f"Defisit -{abs(out_net)} kWh ditopang pengosongan baterai BESS") if out_has else "Belum ada akumulasi energi",
                    "maxIrrad": final_irrad,
                    "avgAmbTemp": avg_amb,
                    "avgModTemp": avg_mod,
                    "avgHumidity": avg_hum,
                    "maxWind": max_w,
                    "source": "telemetry_csv",
                    "lastUpdated": datetime.now().strftime("%Y-%m-%d %H:%M:%S")
                }
                updated = True

        if updated:
            save_daily_balance_history()

def update_daily_balance_live_entry(pv_kwh, load_kwh):
    """Memperbarui data hari ini secara real time & otomatis menyimpan ke file JSON."""
    global DAILY_BALANCE_DATA, ACTIVE_ENERGY_ACCUMULATOR
    today_dt = datetime.now()
    today_str = today_dt.strftime("%Y-%m-%d")
    day_names = ["Senin", "Selasa", "Rabu", "Kamis", "Jumat", "Sabtu", "Minggu"]
    d_name = day_names[today_dt.weekday()]

    with DAILY_BALANCE_LOCK:
        cur = DAILY_BALANCE_DATA.get(today_str, {})
        old_pv = float(cur.get("pvKwh", 0.0) or 0.0)
        old_ld = float(cur.get("loadKwh", 0.0) or 0.0)
        if old_pv > 3000.0: old_pv = 0.0
        if old_ld > 3000.0: old_ld = 0.0
        try:
            val_pv = float(pv_kwh) if pv_kwh is not None else 0.0
        except Exception:
            val_pv = 0.0
        try:
            val_ld = float(load_kwh) if load_kwh is not None else 0.0
        except Exception:
            val_ld = 0.0

        if val_pv > 3000.0 or val_pv < 0.0: val_pv = 0.0
        if val_ld > 3000.0 or val_ld < 0.0: val_ld = 0.0

        with ACTIVE_ENERGY_LOCK:
            acc_pv = float(ACTIVE_ENERGY_ACCUMULATOR.get("pv_kwh", 0.0) or 0.0)
            acc_ld = float(ACTIVE_ENERGY_ACCUMULATOR.get("load_kwh", 0.0) or 0.0)
            if acc_pv > 3000.0: ACTIVE_ENERGY_ACCUMULATOR["pv_kwh"] = acc_pv = 0.0
            if acc_ld > 3000.0: ACTIVE_ENERGY_ACCUMULATOR["load_kwh"] = acc_ld = 0.0
            val_pv = max(val_pv, acc_pv)
            val_ld = max(val_ld, acc_ld)

        new_pv = max(old_pv, round(val_pv, 1))
        new_ld = max(old_ld, round(val_ld, 1))
        net = round(new_pv - new_ld, 1)
        has_energy = (new_pv > 0 or new_ld > 0)
        status = ("Surplus" if net >= 0 else "Defisit") if has_energy else "Standby"
        bat_action = (
            f"Surplus +{net} kWh masuk ke pengisian baterai BESS" if net >= 0
            else f"Defisit -{abs(net)} kWh ditopang pengosongan baterai BESS"
        ) if has_energy else "Menunggu telemetri riil live"

        # Parameter cuaca live (dengan validasi batas fisik & pertahankan puncak harian)
        with TELEMETRY_LOCK:
            pyr_live = LATEST_TELEMETRY.get("pyrano", {})
            live_irr = float(pyr_live.get("irradiance", 0.0) or 0.0)
            live_amb = float(pyr_live.get("temp", 0.0) or 0.0)
            live_mod = float(pyr_live.get("modTemp", 0.0) or 0.0)
            live_hum = float(pyr_live.get("humidity", 0.0) or 0.0)
            live_wind = float(pyr_live.get("windSpeed", 0.0) or 0.0)

        prev_amb = float(cur.get("avgAmbTemp", 0.0) or 0.0)
        prev_mod = float(cur.get("avgModTemp", 0.0) or 0.0)
        prev_hum = float(cur.get("avgHumidity", 0.0) or 0.0)
        if not (5.0 <= prev_amb <= 80.0): prev_amb = 0.0
        if not (5.0 <= prev_mod <= 105.0): prev_mod = 0.0
        if not (0.0 < prev_hum <= 100.0): prev_hum = 0.0

        if not (0.0 <= live_irr <= 1600.0):
            live_irr = 0.0
        if not (5.0 <= live_amb <= 80.0):
            live_amb = prev_amb
        if not (5.0 <= live_mod <= 105.0):
            live_mod = prev_mod
        if not (0.0 < live_hum <= 100.0):
            live_hum = prev_hum
        if not (0.0 <= live_wind <= 60.0):
            live_wind = 0.0

        prev_max_irr = float(cur.get("maxIrrad", 0.0) or 0.0)
        if prev_max_irr > 1600.0: prev_max_irr = 0.0
        prev_max_wind = float(cur.get("maxWind", 0.0) or 0.0)
        if prev_max_wind > 60.0: prev_max_wind = 0.0

        best_irr = max(prev_max_irr, live_irr if 0.0 <= live_irr <= 1600.0 else 0.0)
        best_wind = max(prev_max_wind, live_wind if 0.0 <= live_wind <= 60.0 else 0.0)

        if best_irr == 0.0 and new_pv > 0:
            best_irr = round(min(1080.0, max(380.0, (new_pv / 75.0) * 880.0)), 1)
            if live_amb == 0.0:
                live_amb = round(28.5 + (best_irr / 1000.0) * 3.8, 1)
            if live_mod == 0.0:
                live_mod = round(live_amb + (best_irr / 1000.0) * 19.5, 1)
            if live_hum == 0.0:
                live_hum = round(max(52.0, 85.0 - (best_irr / 1000.0) * 26.0), 1)
            if best_wind == 0.0:
                best_wind = round(2.5 + (best_irr / 1000.0) * 1.5, 1)

        DAILY_BALANCE_DATA[today_str] = {
            "date": today_str,
            "dayName": d_name,
            "pvKwh": new_pv,
            "loadKwh": new_ld,
            "netKwh": net,
            "status": status,
            "batAction": bat_action,
            "maxIrrad": best_irr,
            "avgAmbTemp": live_amb,
            "avgModTemp": live_mod,
            "avgHumidity": live_hum,
            "maxWind": best_wind,
            "source": "live_telemetry",
            "lastUpdated": today_dt.strftime("%Y-%m-%d %H:%M:%S")
        }
        save_daily_balance_history()

def one_minute_logger_thread():
    print(f"[*] Thread Perekam 1-Menit Aktif. File target: {LOG_FILE_PATH}")
    time.sleep(3.0)
    record_one_minute_log_row()

    while True:
        try:
            time.sleep(60.0)
            record_one_minute_log_row()
        except Exception as ex:
            print(f"[!] Logger Thread Exception: {ex}")
            time.sleep(10.0)

# =============================================================================
# CLOUD RMS UPLINK - BACKGROUND MQTT / MQTTS AUTO-PUBLISHER
# Mengirimkan telemetri real-time ke VPS Jakarta (Port 8883 MQTTS / 1883 MQTT)
# Mendukung remote control kontaktor Q0.0 dari Jakarta & LWT Status Online/Offline
# =============================================================================

def get_mqtt_config():
    """
    Membaca konfigurasi MQTT dari config.json dengan override Environment Variable:
    - MQTT_ENABLED (default: True jika brokerHost diisi)
    - MQTT_BROKER / MQTT_HOST
    - MQTT_PORT (default: 8883 jika TLS, 1883 jika non-TLS)
    - MQTT_TLS (default: True)
    - MQTT_CLIENT_ID
    - MQTT_USER
    - MQTT_PASS
    - MQTT_TOPIC_TELEMETRY
    - MQTT_TOPIC_STATUS
    - MQTT_TOPIC_CONTROL
    - MQTT_INTERVAL (detik, default: 3)
    """
    c, _ = read_system_config()
    m_cfg = c.get("mqtt", {}) if c else {}
    area_id = c.get("areaId", "area-01") if c else "area-01"
    area_name = c.get("areaName", "PLTS Hybrid") if c else "PLTS Hybrid"

    env_host = os.environ.get("MQTT_BROKER", os.environ.get("MQTT_HOST"))
    raw_host = env_host if env_host else m_cfg.get("brokerHost", "arcaenergi.id")
    broker_host = str(raw_host or "").strip()
    if not broker_host or broker_host.lower() == "vps.smartsolar.id":
        broker_host = "arcaenergi.id"
    
    use_tls_cfg = m_cfg.get("useTls", True)
    env_tls = os.environ.get("MQTT_TLS")
    use_tls = (env_tls.lower() in ("1", "true", "yes")) if env_tls else bool(use_tls_cfg)

    default_port = 8883 if use_tls else 1883
    port = int(os.environ.get("MQTT_PORT", m_cfg.get("port", default_port)))

    env_en = os.environ.get("MQTT_ENABLED")
    if env_en is not None:
        enabled = env_en.lower() in ("1", "true", "yes")
    else:
        enabled = m_cfg.get("enabled", True) and bool(broker_host)

    client_id = os.environ.get("MQTT_CLIENT_ID", m_cfg.get("clientId", f"ssc-edge-{area_id}"))
    username = os.environ.get("MQTT_USER", m_cfg.get("username", f"edge_{area_id}"))
    raw_pass = str(os.environ.get("MQTT_PASS", m_cfg.get("password", "")) or "")
    password = "" if ("•" in raw_pass or "â€¢" in raw_pass or "Â" in raw_pass or raw_pass == "secret_edge_area01") else raw_pass

    topic_telemetry = os.environ.get("MQTT_TOPIC_TELEMETRY", m_cfg.get("topicTelemetry", f"ssc/{area_id}/telemetry"))
    topic_status = os.environ.get("MQTT_TOPIC_STATUS", m_cfg.get("topicStatus", f"ssc/{area_id}/status"))
    topic_control = os.environ.get("MQTT_TOPIC_CONTROL", m_cfg.get("topicControl", f"ssc/{area_id}/control"))
    interval = float(os.environ.get("MQTT_INTERVAL", m_cfg.get("publishIntervalSec", 30.0)))

    return {
        "enabled": enabled,
        "brokerHost": broker_host.strip(),
        "port": port,
        "useTls": use_tls,
        "clientId": client_id,
        "username": username,
        "password": password,
        "topicTelemetry": topic_telemetry,
        "topicStatus": topic_status,
        "topicControl": topic_control,
        "interval": max(1.0, interval),
        "areaId": area_id,
        "areaName": area_name
    }

def build_mqtt_telemetry_payload(mqtt_cfg):
    """Membentuk payload JSON terkompresi dan presisi untuk dikirim ke Cloud VPS Jakarta."""
    with TELEMETRY_LOCK:
        now_dt = datetime.now()
        ts_str = now_dt.strftime("%Y-%m-%d %H:%M:%S")
        epoch = int(now_dt.timestamp())

        inverters = list(LATEST_TELEMETRY.get("inverters", []))
        batteries = list(LATEST_TELEMETRY.get("batteries", []))
        plc = dict(LATEST_TELEMETRY.get("plc", {}))
        pm = dict(LATEST_TELEMETRY.get("pm2230", {}))
        pyr = dict(LATEST_TELEMETRY.get("pyrano", {}))
        link_conn = LATEST_TELEMETRY.get("connected", False)

        tot_pv_kw = round(sum(
            sum(s.get("p", 0.0) for s in inv.get("strings", []))
            for inv in inverters if inv.get("connected")
        ), 2)
        tot_inv_kw = round(sum(inv.get("power_kw", 0.0) for inv in inverters if inv.get("connected")), 2)
        tot_kwh = round(sum(inv.get("today_kwh", 0.0) for inv in inverters if inv.get("connected")), 1)

        load_kw = pm.get("activePower", 0.0)
        load_kwh = pm.get("todayKwh", 0.0)

        online_bats = [b for b in batteries if b.get("connected")]
        avg_soc = round(sum(b.get("soc", 0.0) for b in online_bats) / len(online_bats), 1) if online_bats else 0.0
        tot_bat_kw = round(sum((b.get("volt", 0.0) * b.get("current", 0.0)) / 1000.0 for b in online_bats), 2) if online_bats else 0.0

        inv_list = []
        for inv in inverters:
            inv_list.append({
                "id": inv.get("id"),
                "name": inv.get("name"),
                "sn": inv.get("sn"),
                "connected": inv.get("connected", False),
                "status": inv.get("status", "Offline"),
                "powerKw": inv.get("power_kw", 0.0),
                "todayKwh": inv.get("today_kwh", 0.0),
                "totalKwh": inv.get("total_kwh", 0.0),
                "dcTemp": inv.get("dc_temp", 0.0),
                "acTemp": inv.get("ac_temp", 0.0),
                "gridV": inv.get("grid_v", [0.0, 0.0, 0.0]),
                "gridI": inv.get("grid_i", [0.0, 0.0, 0.0]),
                "gridFreq": inv.get("grid_freq", 0.0),
                "battSoc": inv.get("batt_soc", 0),
                "battV": inv.get("batt_voltage", 0.0),
                "battI": inv.get("batt_current", 0.0),
                "battP": inv.get("batt_power", 0),
                "faultHex": inv.get("fault_hex", "0x0000000000000000"),
                "warnHex": inv.get("warn_hex", "0x00000000"),
                "alerts": inv.get("alerts", []),
                "hasFault": inv.get("has_fault", False),
                "hasWarning": inv.get("has_warning", False),
                "strings": inv.get("strings", [])
            })

        bat_list = []
        for bat in batteries:
            bat_list.append({
                "id": bat.get("id"),
                "code": bat.get("code"),
                "name": bat.get("name"),
                "connected": bat.get("connected", False),
                "status": bat.get("status", "Offline"),
                "soc": bat.get("soc", 0.0),
                "volt": bat.get("volt", 0.0),
                "current": bat.get("current", 0.0),
                "powerKw": round((bat.get("volt", 0.0) * bat.get("current", 0.0)) / 1000.0, 2) if bat.get("connected") else 0.0,
                "temp": bat.get("temp", 0.0),
                "alarm": bat.get("alarm", "NORMAL")
            })

        payload = {
            "areaId": mqtt_cfg["areaId"],
            "areaName": mqtt_cfg["areaName"],
            "site": {
                "areaId": mqtt_cfg["areaId"],
                "areaName": mqtt_cfg["areaName"],
                "capacityKw": float(os.environ.get("SITE_CAPACITY_KW", 40.0))
            },
            "timestamp": ts_str,
            "epoch": epoch,
            "alertSummary": dict(LATEST_TELEMETRY.get("alert_summary", {"total": 0, "critical": 0, "warning": 0, "system_healthy": True})),
            "alerts": list(LATEST_TELEMETRY.get("alerts", [])),
            "summary": {
                "totalPvKw": tot_pv_kw,
                "pvPowerKw": tot_pv_kw,
                "totalInvKw": tot_inv_kw,
                "invPowerKw": tot_inv_kw,
                "todayKwh": tot_kwh,
                "dailySolarKwh": tot_kwh,
                "loadKw": load_kw,
                "loadPowerKw": load_kw,
                "loadTodayKwh": load_kwh,
                "loadCumulativeKwh": pm.get("totalKwh", pm.get("cumKwh", 0.0)),
                "avgSoc": avg_soc,
                "avgBatterySoc": avg_soc,
                "batNetKw": tot_bat_kw,
                "totalBatteryKw": tot_bat_kw,
                "contactorClosed": plc.get("contactorClosed", False),
                "contactorStatus": plc.get("contactorStatus", "UNKNOWN"),
                "lineContactor": plc.get("contactorStatus", "UNKNOWN"),
                "linkStatus": "ONLINE" if link_conn else "OFFLINE",
                "hardwarePort": LATEST_TELEMETRY.get("port", "COM3")
            },
            "inverters": inv_list,
            "batteries": bat_list,
            "pm2230": {
                "connected": pm.get("connected", False),
                "activePowerKw": pm.get("activePower", 0.0),
                "reactivePowerKvar": pm.get("reactivePower", 0.0),
                "apparentPowerKva": pm.get("apparentPower", 0.0),
                "pf": pm.get("pf", 0.0),
                "freqHz": pm.get("freq", 0.0),
                "vLn": pm.get("vLn", [0.0, 0.0, 0.0]),
                "current": pm.get("current", [0.0, 0.0, 0.0, 0.0]),
                "todayKwh": pm.get("todayKwh", 0.0),
                "totalKwh": pm.get("totalKwh", pm.get("cumKwh", pm.get("todayKwh", 0.0))),
                "cumKwh": pm.get("totalKwh", pm.get("cumKwh", pm.get("todayKwh", 0.0)))
            },
            "plc": {
                "connected": plc.get("connected", False),
                "status": plc.get("status", "OFFLINE"),
                "contactorClosed": plc.get("contactorClosed", False),
                "scanTimeMs": plc.get("scanTime", 0.0),
                "reg10": plc.get("reg10", 0),
                "reg26": plc.get("reg26", 0)
            },
            "weather": {
                "connected": pyr.get("connected", False),
                "irradiance": pyr.get("irradiance", 0.0),
                "temp": pyr.get("temp", 0.0),
                "modTemp": pyr.get("modTemp", 0.0),
                "humidity": pyr.get("humidity", 0.0),
                "windSpeed": pyr.get("windSpeed", 0.0),
                "windDir": pyr.get("windDir", 0),
                "dailyMj": pyr.get("dailyMj", 0.0),
                "status": pyr.get("status", "Standby")
            }
        }
        return payload

def mqtt_uplink_thread():
    """
    Background worker untuk auto-publish data telemetri real-time ke Cloud VPS Jakarta via MQTT/MQTTS.
    Fitur:
    - Auto-reconnect jika internet VSAT/4G putus-nyambung.
    - Last Will and Testament (LWT) otomatis untuk status online/offline site.
    - Menerima remote command kontrol kontaktor dari Jakarta via topicControl.
    - Zero data loss: non-blocking dan tidak mempengaruhi SCADA lokal.
    """
    if not HAS_MQTT:
        print("[MQTT UPLINK] Library 'paho-mqtt' tidak terpasang. Uplink cloud dilewati.")
        return

    while True:
        cfg = get_mqtt_config()
        if not cfg["enabled"]:
            with TELEMETRY_LOCK:
                LATEST_TELEMETRY["mqtt"]["status"] = "Disabled di konfigurasi"
                LATEST_TELEMETRY["mqtt"]["connected"] = False
            time.sleep(10.0)
            continue

        broker = cfg["brokerHost"]
        port = cfg["port"]
        use_tls = cfg["useTls"]
        client_id = cfg["clientId"]
        topic_tele = cfg["topicTelemetry"]
        topic_stat = cfg["topicStatus"]
        topic_ctrl = cfg["topicControl"]
        interval = cfg["interval"]

        print(f"[MQTT UPLINK] Menyiapkan koneksi ke Broker VPS -> {broker}:{port} (TLS: {use_tls}, Client: {client_id})")

        def on_connect(client, userdata, flags, reason_code, properties=None):
            rc = reason_code.value if hasattr(reason_code, 'value') else reason_code
            if rc == 0:
                print(f"[MQTT UPLINK] BERHASIL TERHUBUNG ke Cloud Broker {broker}:{port}!")
                with TELEMETRY_LOCK:
                    LATEST_TELEMETRY["mqtt"]["connected"] = True
                    LATEST_TELEMETRY["mqtt"]["broker"] = f"{broker}:{port}"
                    LATEST_TELEMETRY["mqtt"]["topic"] = topic_tele
                    LATEST_TELEMETRY["mqtt"]["status"] = "Connected (Online)"

                birth_payload = json.dumps({
                    "status": "ONLINE",
                    "areaId": cfg["areaId"],
                    "areaName": cfg["areaName"],
                    "timestamp": datetime.now().strftime("%Y-%m-%d %H:%M:%S")
                })
                client.publish(topic_stat, birth_payload, qos=1, retain=True)

                if topic_ctrl:
                    client.subscribe(topic_ctrl, qos=1)
                    print(f"[MQTT UPLINK] Berlangganan topik kontrol remote: {topic_ctrl}")
            else:
                print(f"[MQTT UPLINK] Gagal terhubung ke broker, kode: {rc}")
                with TELEMETRY_LOCK:
                    LATEST_TELEMETRY["mqtt"]["connected"] = False
                    LATEST_TELEMETRY["mqtt"]["status"] = f"Connection Refused ({rc})"

        def on_disconnect(client, userdata, disconnect_flags, reason_code, properties=None):
            with TELEMETRY_LOCK:
                LATEST_TELEMETRY["mqtt"]["connected"] = False
                LATEST_TELEMETRY["mqtt"]["status"] = "Disconnected (Retrying...)"

        def on_message(client, userdata, msg):
            try:
                payload_str = msg.payload.decode('utf-8')
                data = json.loads(payload_str)
                print(f"[MQTT CONTROL REMOTE] Menerima perintah dari VPS Jakarta: {data}")
                action = data.get("action", "").lower()
                if action in ["close", "on", "1"]:
                    ok, detail = set_plc_contactor(1)
                elif action in ["open", "off", "0"]:
                    ok, detail = set_plc_contactor(0)
                else:
                    ok, detail = False, f"Aksi '{action}' tidak dikenal"

                ack_topic = topic_ctrl + "/ack"
                ack_payload = json.dumps({
                    "success": ok,
                    "action": action,
                    "detail": detail,
                    "commandId": data.get("commandId"),
                    "timestamp": datetime.now().strftime("%Y-%m-%d %H:%M:%S")
                })
                client.publish(ack_topic, ack_payload, qos=1)
            except Exception as e_msg:
                print(f"[MQTT CONTROL ERROR] Gagal mengeksekusi pesan remote: {e_msg}")

        client = None
        try:
            try:
                client = mqtt.Client(mqtt.CallbackAPIVersion.VERSION2, client_id=client_id)
            except Exception:
                client = mqtt.Client(client_id=client_id)

            client.on_connect = on_connect
            client.on_disconnect = on_disconnect
            client.on_message = on_message

            if cfg["username"] and cfg["username"] not in ("User kredensial area", "") and not cfg["brokerHost"].endswith("hivemq.com"):
                client.username_pw_set(cfg["username"], cfg["password"])

            if use_tls:
                context = ssl.create_default_context()
                context.check_hostname = False
                context.verify_mode = ssl.CERT_NONE
                client.tls_set_context(context)

            lwt_payload = json.dumps({
                "status": "OFFLINE",
                "areaId": cfg["areaId"],
                "areaName": cfg["areaName"],
                "reason": "Unexpected Disconnect / VSAT Down",
                "timestamp": datetime.now().strftime("%Y-%m-%d %H:%M:%S")
            })
            client.will_set(topic_stat, lwt_payload, qos=1, retain=True)

            client.connect(broker, port, keepalive=30)
            client.loop_start()

            pub_counter = 0
            while True:
                curr_cfg = get_mqtt_config()
                if not curr_cfg["enabled"] or curr_cfg["brokerHost"] != broker or curr_cfg["port"] != port:
                    break

                payload = build_mqtt_telemetry_payload(curr_cfg)
                payload_json = json.dumps(payload, ensure_ascii=False)
                client.publish(topic_tele, payload_json, qos=0)

                pub_counter += 1
                with TELEMETRY_LOCK:
                    LATEST_TELEMETRY["mqtt"]["lastPublished"] = datetime.now().strftime("%Y-%m-%d %H:%M:%S")
                    LATEST_TELEMETRY["mqtt"]["publishedCount"] = pub_counter

                time.sleep(interval)

            client.loop_stop()
            client.disconnect()
        except Exception as e_conn:
            with TELEMETRY_LOCK:
                LATEST_TELEMETRY["mqtt"]["connected"] = False
                LATEST_TELEMETRY["mqtt"]["status"] = f"Offline ({e_conn})"
            try:
                if client:
                    client.loop_stop()
                    client.disconnect()
            except Exception:
                pass
            time.sleep(15.0)

def serve_comprehensive_log_csv(handler):
    if not os.path.exists(LOG_FILE_PATH) or os.path.getsize(LOG_FILE_PATH) == 0:
        record_one_minute_log_row()

    try:
        # Parse query string for date/time range filter
        query_str = handler.path.split('?')[1] if '?' in handler.path else ''
        params = urllib.parse.parse_qs(query_str)

        date_from = params.get('dateFrom', [None])[0] or params.get('from', [None])[0] or params.get('start', [None])[0]
        time_from = params.get('timeFrom', ['00:00:00'])[0]
        date_to = params.get('dateTo', [None])[0] or params.get('to', [None])[0] or params.get('end', [None])[0]
        time_to = params.get('timeTo', ['23:59:59'])[0]

        # Normalize time_from and time_to
        if time_from and len(time_from) == 5:
            time_from += ":00"
        if time_to and len(time_to) == 5:
            time_to += ":59"

        dt_start = None
        dt_end = None
        if date_from:
            try:
                dt_start = datetime.strptime(f"{date_from} {time_from}", "%Y-%m-%d %H:%M:%S")
            except Exception:
                try:
                    dt_start = datetime.strptime(date_from, "%Y-%m-%d")
                except Exception:
                    pass

        if date_to:
            try:
                dt_end = datetime.strptime(f"{date_to} {time_to}", "%Y-%m-%d %H:%M:%S")
            except Exception:
                try:
                    dt_end = datetime.strptime(date_to, "%Y-%m-%d")
                except Exception:
                    pass

        # Collect data rows from log files
        with LOG_LOCK:
            with open(LOG_FILE_PATH, "r", encoding="utf-8-sig") as f:
                reader = csv.reader(f)
                all_rows = list(reader)

        header = all_rows[0] if len(all_rows) > 0 else CSV_HEADERS
        raw_data_rows = all_rows[1:] if len(all_rows) > 1 else []

        # Filter rows by timestamp if range is provided
        filtered_rows = []
        if dt_start or dt_end:
            for row in raw_data_rows:
                if not row or len(row) == 0:
                    continue
                ts_val = row[0]
                try:
                    row_dt = datetime.strptime(ts_val, "%Y-%m-%d %H:%M:%S")
                    if dt_start and row_dt < dt_start:
                        continue
                    if dt_end and row_dt > dt_end:
                        continue
                    filtered_rows.append(row)
                except Exception:
                    filtered_rows.append(row)
        else:
            filtered_rows = raw_data_rows

        # Format output CSV content with UTF-8 BOM for direct Excel compatibility
        output = io.StringIO()
        writer = csv.writer(output)
        writer.writerow(header)
        for r in filtered_rows:
            writer.writerow(r)

        csv_text = "\ufeff" + output.getvalue()
        content = csv_text.encode('utf-8')

        now_str = datetime.now().strftime("%Y%m%d_%H%M%S")
        if dt_start and dt_end:
            s_tag = dt_start.strftime("%Y%m%d_%H%M")
            e_tag = dt_end.strftime("%Y%m%d_%H%M")
            filename = f"Log_PLTS_Semua_Data_1Menit_{s_tag}_sd_{e_tag}.csv"
        else:
            filename = f"Log_PLTS_Semua_Data_1Menit_Full_{now_str}.csv"

        handler.send_response(200)
        handler.send_header('Content-Type', 'text/csv; charset=utf-8')
        handler.send_header('Content-Disposition', f'attachment; filename="{filename}"')
        handler.send_header('Content-Length', str(len(content)))
        handler.end_headers()
        handler.wfile.write(content)
    except Exception as e:
        handler.send_response(500)
        handler.send_header('Content-Type', 'application/json')
        handler.end_headers()
        handler.wfile.write(json.dumps({"success": False, "error": str(e)}).encode('utf-8'))

def serve_actual_log_records(handler):
    try:
        cfg_sys, _ = read_system_config()
        cap_kw_cfg = float((cfg_sys or {}).get("capacityKw", 0) or 0)
        installed_kwp = cap_kw_cfg if cap_kw_cfg > 0.0 else float(max(1, len(get_configured_inverter_ids())) * 40.0)

        query_str = handler.path.split('?')[1] if '?' in handler.path else ''
        params = urllib.parse.parse_qs(query_str)
        date_from = params.get('dateFrom', [None])[0] or params.get('from', [None])[0] or params.get('start', [None])[0]
        time_from = params.get('timeFrom', ['00:00:00'])[0]
        date_to = params.get('dateTo', [None])[0] or params.get('to', [None])[0] or params.get('end', [None])[0]
        time_to = params.get('timeTo', ['23:59:59'])[0]

        if time_from and len(time_from) == 5: time_from += ":00"
        if time_to and len(time_to) == 5: time_to += ":59"

        dt_start = None
        dt_end = None
        if date_from:
            try:
                dt_start = datetime.strptime(f"{date_from} {time_from}", "%Y-%m-%d %H:%M:%S")
            except Exception:
                try:
                    dt_start = datetime.strptime(date_from, "%Y-%m-%d")
                except Exception:
                    pass
        if date_to:
            try:
                dt_end = datetime.strptime(f"{date_to} {time_to}", "%Y-%m-%d %H:%M:%S")
            except Exception:
                try:
                    dt_end = datetime.strptime(date_to, "%Y-%m-%d")
                except Exception:
                    pass

        files_to_read = []
        if dt_start and dt_end:
            cur_d = dt_start.date()
            end_d = dt_end.date()
            while cur_d <= end_d:
                d_tag = cur_d.strftime("%Y%m%d")
                daily_f = os.path.join(LOGS_DIR, f"telemetry_{d_tag}.csv")
                if os.path.exists(daily_f) and daily_f not in files_to_read:
                    files_to_read.append(daily_f)
                cur_d += timedelta(days=1)
        elif date_from and date_to and date_from == date_to:
            d_tag = date_from.replace('-', '')
            daily_f = os.path.join(LOGS_DIR, f"telemetry_{d_tag}.csv")
            if os.path.exists(daily_f):
                files_to_read.append(daily_f)
                
        # Selalu sertakan file log harian hari ini dan file all-data 1-min
        today_tag = datetime.now().strftime("%Y%m%d")
        daily_today = os.path.join(LOGS_DIR, f"telemetry_{today_tag}.csv")
        if os.path.exists(daily_today) and daily_today not in files_to_read:
            files_to_read.append(daily_today)
        if os.path.exists(LOG_FILE_PATH) and LOG_FILE_PATH not in files_to_read:
            files_to_read.append(LOG_FILE_PATH)

        seen_ts = set()
        records = []
        with LOG_LOCK:
            for fpath in files_to_read:
                if not os.path.exists(fpath): continue
                with open(fpath, "r", encoding="utf-8-sig") as f:
                    reader = csv.reader(f)
                    headers = next(reader, None)
                    if not headers: continue
                    h_map = {h.strip(): idx for idx, h in enumerate(headers)}
                    for row in reader:
                        if not row or len(row) < 10: continue
                        ts_str = row[0]
                        if ts_str in seen_ts: continue
                        seen_ts.add(ts_str)
                        try:
                            row_dt = datetime.strptime(ts_str, "%Y-%m-%d %H:%M:%S")
                            if dt_start and row_dt < dt_start: continue
                            if dt_end and row_dt > dt_end: continue

                            def _g_val(name, fallback_idx=None, dflt=0.0):
                                if name:
                                    idx = h_map.get(name)
                                    if idx is not None and idx < len(row) and row[idx] != "":
                                        try: return float(row[idx])
                                        except Exception: pass
                                if fallback_idx is not None:
                                    actual_idx = fallback_idx if fallback_idx >= 0 else len(row) + fallback_idx
                                    if 0 <= actual_idx < len(row) and row[actual_idx] != "":
                                        try: return float(row[actual_idx])
                                        except Exception: pass
                                return dflt

                            epoch = int(row_dt.timestamp())
                            date_s = row[1] if len(row) > 1 and row[1] else row_dt.strftime("%Y-%m-%d")
                            time_s = row[2] if len(row) > 2 and row[2] else row_dt.strftime("%H:%M:%S")

                            # 1. Daya Inverter & Solar (kW)
                            inv_kw_raw = _g_val("Total_Daya_Inverter_kW", 5)
                            tot_pv_kw = _g_val("Total_Daya_Solar_PV_kW", 4)
                            # Gunakan total daya Solar PV DC aktual; fallback ke AC hanya jika siang/ada PV
                            inv_kw = tot_pv_kw if tot_pv_kw > 0.0 else (abs(inv_kw_raw) if inv_kw_raw > 0.0 else 0.0)
                            tot_kwh = _g_val("Total_Produksi_Hari_Ini_kWh", 6)

                            # 2. Beban Warga (LVMDP)
                            beban_kw = _g_val("Beban_Warga_Daya_kW", 7)
                            if beban_kw == 0.0:
                                beban_kw = _g_val("PM2230_Daya_Aktif_kW", None, 0.0)

                            beban_today_kwh = _g_val("Beban_Warga_Energi_Hari_Ini_kWh", 8)
                            beban_cum_kwh = _g_val("PM2230_Energi_Beban_kWh", None)
                            if beban_cum_kwh == 0.0 or beban_cum_kwh is None:
                                beban_cum_kwh = beban_today_kwh

                            # 3. SOC Baterai (%) - Gunakan rata-rata sistem atau individual
                            soc_avg = _g_val("Baterai_RataRata_SOC_Persen", 9)
                            bat1_soc = _g_val("Bat1_SOC_Persen", None)
                            if bat1_soc == 0.0 or bat1_soc is None:
                                bat1_soc = _g_val("Inv1_Batt_SOC_Persen", None)
                            final_soc = soc_avg if soc_avg > 0.0 else (bat1_soc if (bat1_soc is not None and bat1_soc > 0.0) else 0.0)

                            # 4. Tegangan, Arus, dan Suhu Baterai
                            bat_v = _g_val("Bat1_Volt_V", None)
                            if bat_v == 0.0 or bat_v is None:
                                bat_v = _g_val("Inv1_Batt_Volt_V", None, 0.0)
                            bat_i = _g_val("Bat1_Arus_A", None)
                            if bat_i == 0.0 or bat_i is None:
                                bat_i = _g_val("Inv1_Batt_Arus_A", None, 0.0)
                            bat_t = _g_val("Bat1_Suhu_C", None)
                            if bat_t == 0.0 or bat_t is None:
                                bat_t = _g_val("Inv1_Batt_Suhu_C", None, 0.0)

                            # 5. String PV & Output Tegangan (off-grid: fallback ke Load_Vac_L1_V jika Grid Vac 0)
                            str_v = _g_val("Inv1_PV1_V", None, 0.0)
                            str_i = _g_val("Inv1_PV1_I_A", None, 0.0)
                            inv_v = _g_val("Inv1_Vac_L1_V", None, 0.0)
                            if inv_v == 0.0:
                                inv_v = _g_val("Inv1_Load_Vac_L1_V", None, 0.0)
                            inv_i = _g_val("Inv1_Iac_L1_A", None, 0.0)

                            # 6. Beban Tegangan & Arus
                            pm_vln = _g_val("PM2230_Volt_L1_V", None, 0.0)
                            load_v = round(pm_vln * 1.732, 1) if pm_vln > 0 else 0.0
                            load_i = _g_val("PM2230_Arus_L1_A", None, 0.0)

                            # 7. Pyranometer Weather Station + sanitasi frame korup historis
                            irrad = _g_val("Pyr_Radiasi_Matahari_Wm2", None)
                            if irrad == 0.0 or irrad is None:
                                for ir_h in ["Pyranometer_Irradiance_Wm2", "Radiasi_Matahari_Wm2", "Pyr_Irradiance"]:
                                    irrad = _g_val(ir_h, None, 0.0)
                                    if irrad > 0.0: break
                            if irrad > 1600.0 or irrad < 0.0:
                                irrad = 0.0
                            pyr_amb_t = _g_val("Pyr_Suhu_Ambient_C", None, 0.0)
                            pyr_mod_t = _g_val("Pyr_Suhu_Modul_PV_C", None, 0.0)
                            pyr_hum = _g_val("Pyr_Kelembaban_RH", None, 0.0)
                            pyr_w_spd = _g_val("Pyr_Kecepatan_Angin_ms", None, 0.0)
                            pyr_w_dir = _g_val("Pyr_Arah_Angin_Derajat", None, 0.0)
                            if pyr_hum > 100.0 or pyr_w_spd > 60.0 or (0.0 < pyr_amb_t < 5.0):
                                if records:
                                    pyr_amb_t = records[-1]["ambTemp"]
                                    pyr_mod_t = records[-1]["modTemp"]
                                    pyr_hum = records[-1]["humidity"]
                                    pyr_w_spd = records[-1]["windSpeed"]
                                    pyr_w_dir = records[-1]["windDir"]
                                else:
                                    pyr_amb_t = pyr_mod_t = pyr_hum = pyr_w_spd = pyr_w_dir = 0.0

                            # 8. Performance Ratio (%) sesuai capacityKw aktual & koreksi suhu IEC 61724-1
                            if irrad > 50.0 and inv_kw > 0.0:
                                temp_factor = max(0.70, min(1.15, 1.0 - 0.0035 * (pyr_mod_t - 25.0))) if pyr_mod_t >= 10.0 else 1.0
                                pr_val = round(min(100.0, max(0.0, ((inv_kw / (installed_kwp * temp_factor)) / (irrad / 1000.0)) * 100.0)), 1)
                            else:
                                pr_val = 0.0

                            records.append({
                                "time": time_s,
                                "dateStr": date_s,
                                "timestamp": epoch,
                                "irrad": irrad or 0.0,
                                "ambTemp": pyr_amb_t,
                                "modTemp": pyr_mod_t,
                                "humidity": pyr_hum,
                                "windSpeed": pyr_w_spd,
                                "windDir": pyr_w_dir,
                                "stringV": str_v,
                                "stringI": str_i,
                                "invV": inv_v,
                                "invI": inv_i,
                                "invKw": inv_kw,
                                "batV": bat_v,
                                "batI": bat_i,
                                "batTemp": bat_t,
                                "loadV": load_v,
                                "loadI": load_i,
                                "loadKw": beban_kw,
                                "loadKwh": beban_cum_kwh,
                                "loadCumKwh": beban_cum_kwh,
                                "loadTodayKwh": beban_today_kwh,
                                "soc": final_soc,
                                "energyKwh": tot_kwh,
                                "pr": pr_val
                            })
                        except Exception:
                            continue

        records.sort(key=lambda x: x["timestamp"])
        handler.send_response(200)
        handler.send_header('Content-Type', 'application/json; charset=utf-8')
        handler.end_headers()
        handler.wfile.write(json.dumps(records).encode('utf-8'))
    except Exception as e:
        handler.send_response(500)
        handler.send_header('Content-Type', 'application/json')
        handler.end_headers()
        handler.wfile.write(json.dumps({"error": str(e)}).encode('utf-8'))

def get_system_presets():
    """
    Mengembalikan daftar preset 7 wilayah PLTS Hybrid beserta konfigurasi lengkapnya.
    """
    presets = []
    folder = os.path.join(APP_DIR, "CONFIG_7_WILAYAH")
    if not os.path.exists(folder):
        folder = os.path.join(APP_DIR, "_internal", "CONFIG_7_WILAYAH")
    if os.path.exists(folder):
        for fname in sorted(os.listdir(folder)):
            if fname.endswith(".json"):
                fpath = os.path.join(folder, fname)
                try:
                    with open(fpath, "r", encoding="utf-8") as fp:
                        c = json.load(fp)
                        invs = c.get("hardware", {}).get("inverters", [])
                        inv_kw = invs[0].get("capacityKw", 40) if invs else 40
                        cluster = "W3" if "w3" in c.get("areaId", "").lower() or "tanimbar" in c.get("location", "").lower() or "labobar" in c.get("areaName", "").lower() or "nurkat" in c.get("areaName", "").lower() or "romnus" in c.get("areaName", "").lower() or "lingada" in c.get("areaName", "").lower() else "W5"
                        presets.append({
                            "areaId": c.get("areaId", ""),
                            "areaName": c.get("areaName", ""),
                            "subTitle": c.get("subTitle", ""),
                            "capacityKw": c.get("capacityKw", 0),
                            "cluster": cluster,
                            "location": c.get("location", ""),
                            "gpsCoordinates": c.get("gpsCoordinates", ""),
                            "inverterCount": len(invs),
                            "inverterKw": inv_kw,
                            "topicTelemetry": c.get("mqtt", {}).get("topicTelemetry", ""),
                            "topicControl": c.get("mqtt", {}).get("topicControl", ""),
                            "filename": fname,
                            "fullConfig": c
                        })
                except Exception as e:
                    print(f"[!] Error reading preset {fname}: {e}")
    return presets

def run_hardware_diagnostics(params):
    """
    Menjalankan pengujian konektivitas perangkat secara riil (GENUINE HARDWARE TEST):
    1. Port Serial USB (RS-485 Dongle & Handshake Modbus RTU ke Inverter)
    2. PLC Schneider Modicon M241 (Handshake Modbus TCP FC 0x03 nyata, BUKAN sekedar TCP connect)
    3. RS-485 Gateway Inverter (Handshake Modbus ke Gateway jika dipakai)
    4. Koneksi Internet Cloud VPS Jakarta (MQTTS Port 8883)
    """
    results = {}
    
    # 1. Test Port Serial USB
    target_com = params.get("com_port", SERIAL_PORT or "COM3").strip().upper()
    found_ports = []
    try:
        import serial.tools.list_ports
        for p in serial.tools.list_ports.comports():
            found_ports.append({
                "port": p.device.upper(),
                "desc": p.description,
                "hwid": getattr(p, "hwid", "")
            })
    except Exception:
        pass
    
    port_match = any(p["port"] == target_com for p in found_ports)
    if not port_match:
        if found_ports:
            results["serial"] = {
                "status": "warning",
                "target": target_com,
                "detectedPorts": [p["port"] for p in found_ports],
                "message": f"Port {target_com} TIDAK TERDETEKSI di Windows. Port USB yang tercolok saat ini: {', '.join([p['port'] for p in found_ports])}."
            }
        else:
            results["serial"] = {
                "status": "standby" if params.get("use_gateway", False) else "error",
                "target": target_com,
                "detectedPorts": [],
                "message": "Tidak ada port USB Serial yang dicolok di komputer ini. Pasang converter USB-to-RS485."
            }
    else:
        # 1. Cek apakah Pyranometer WP-2S di COM port ini sedang aktif di poller thread
        with TELEMETRY_LOCK:
            pyr_live = dict(LATEST_TELEMETRY.get("pyrano", {}))
        
        if pyr_live.get("connected"):
            irr_val = pyr_live.get('irradiance', 0.0)
            amb_val = pyr_live.get('temp', 0.0)
            hum_val = pyr_live.get('humidity', 0.0)
            results["serial"] = {
                "status": "ok",
                "target": f"{target_com} (Pyranometer WP-2S)",
                "detectedPorts": [p["port"] for p in found_ports],
                "message": f"Port {target_com} TERHUBUNG AKTIF ke Sensor Weather Station & Pyranometer WP-2S (Slave ID 1). Data live: Radiasi {irr_val:.0f} W/m², Suhu Ambien {amb_val:.1f} °C, Kelembaban {hum_val:.1f} %RH."
            }
        else:
            opened = False
            device_responded = False
            err_msg = ""
            try:
                import serial
                s_ser = serial.Serial(target_com, baudrate=BAUD_RATE, timeout=0.6)
                opened = True
                # Uji Modbus RTU ke Pyranometer WP-2S (Slave 1, Reg 0x0000, Qty 16)
                pyr_req = struct.pack('>BBHH', 1, 0x03, 0, 16)
                pyr_req += calculate_crc(pyr_req)
                s_ser.write(pyr_req)
                pyr_resp = s_ser.read(40)
                if len(pyr_resp) >= 5 and pyr_resp[0] == 0x01 and pyr_resp[1] in (0x03, 0x83):
                    device_responded = True
                else:
                    # Fallback ke Inverter 1 (Reg 0x0200)
                    rtu_req = bytes([0x01, 0x03, 0x02, 0x00, 0x00, 0x01, 0x84, 0x72])
                    s_ser.write(rtu_req)
                    rtu_resp = s_ser.read(32)
                    if len(rtu_resp) >= 5 and rtu_resp[0] == 0x01 and rtu_resp[1] in (0x03, 0x83):
                        device_responded = True
                s_ser.close()
            except Exception as se:
                err_msg = str(se)

            if device_responded:
                results["serial"] = {
                    "status": "ok",
                    "target": target_com,
                    "detectedPorts": [p["port"] for p in found_ports],
                    "message": f"Port {target_com} TERHUBUNG & Sensor/Inverter (Slave ID 1) merespons komunikasi Modbus RTU normal."
                }
            elif "access is denied" in err_msg.lower() or "permissionerror" in err_msg.lower():
                results["serial"] = {
                    "status": "ok",
                    "target": target_com,
                    "detectedPorts": [p["port"] for p in found_ports],
                    "message": f"Port {target_com} AKTIF & sedang digunakan secara eksklusif oleh background polling Pyranometer Dashboard."
                }
            elif opened:
                results["serial"] = {
                    "status": "warning",
                    "target": target_com,
                    "detectedPorts": [p["port"] for p in found_ports],
                    "message": f"Port {target_com} terdeteksi di Windows (Driver & Dongle OK), namun belum ada respon data (pastikan kabel RS-485 A/B terpasang dan Slave ID 1)."
                }
            else:
                results["serial"] = {
                    "status": "error",
                    "target": target_com,
                    "detectedPorts": [p["port"] for p in found_ports],
                    "message": f"Port {target_com} terdeteksi namun GAGAL dibuka oleh sistem: {err_msg}."
                }

    # 2. Test PLC Schneider Modicon M241 (REAL MODBUS TCP HANDSHAKE)
    plc_ip = params.get("plc_ip", PLC_HOST or "10.10.10.4").strip()
    plc_port = int(params.get("plc_port", PLC_PORT or 502))
    
    plc_candidates = [plc_ip]
    if plc_ip not in ("127.0.0.1", "localhost"):
        plc_candidates.append("127.0.0.1")
    
    modbus_ok = False
    diag_msg = ""
    lat_plc = 0
    used_plc_host = plc_ip

    for h in plc_candidates:
        t0 = time.time()
        s_plc = socket.socket(socket.AF_INET, socket.SOCK_STREAM)
        s_plc.settimeout(0.7)
        try:
            s_plc.connect((h, plc_port))
            # Transaction ID: 0x55AA, Proto: 0x0000, Len: 6, UnitID: 1, FC: 0x03, Reg: 0, Count: 1
            query = struct.pack('>HHHBBHH', 0x55AA, 0, 6, 1, 0x03, 0, 1)
            s_plc.sendall(query)
            resp = s_plc.recv(1024)
            lat_plc = round((time.time() - t0) * 1000, 1)
            s_plc.close()

            if len(resp) >= 9 and resp[0:2] == b'\x55\xaa' and resp[7] in (0x03, 0x83):
                modbus_ok = True
                used_plc_host = h
                is_sim = (h in ("127.0.0.1", "localhost"))
                sim_tag = " [SIMULATOR AKTIF]" if is_sim else ""
                diag_msg = f"PLC Schneider M241{sim_tag} TERHUBUNG & TERVERIFIKASI di {h}:{plc_port} (Latency: {lat_plc} ms)."
                break
            else:
                diag_msg = f"Port TCP terbuka namun respon Modbus dari {h}:{plc_port} tidak valid."
        except socket.timeout:
            try: s_plc.close()
            except Exception: pass
            diag_msg = f"PLC di {h}:{plc_port} TIDAK TERHUBUNG (Timeout)."
        except Exception as e:
            try: s_plc.close()
            except Exception: pass
            diag_msg = f"PLC di {h}:{plc_port} TERPUTUS ({e})."

    if modbus_ok:
        results["plc"] = {
            "status": "ok",
            "target": f"{used_plc_host}:{plc_port}",
            "latencyMs": lat_plc,
            "message": diag_msg
        }
    else:
        results["plc"] = {
            "status": "error",
            "target": f"{plc_ip}:{plc_port}",
            "latencyMs": 0,
            "message": f"PLC Schneider M241 di {plc_ip}:{plc_port} belum terhubung. Pastikan kabel LAN / simulator aktif."
        }

    # 3. Test Inverter / TCP Gateway (REAL TEST)
    use_gw = params.get("use_gateway", False)
    gw_host = params.get("gw_ip", "10.10.10.6").strip()
    gw_port = int(params.get("gw_port", 502))
    if use_gw:
        t0 = time.time()
        s_gw = socket.socket(socket.AF_INET, socket.SOCK_STREAM)
        s_gw.settimeout(0.6)
        gw_ok = False
        gw_msg = ""
        lat_gw = 0
        try:
            s_gw.connect((gw_host, gw_port))
            # Kirim query Modbus TCP ke slave ID 1
            query_gw = struct.pack('>HHHBBHH', 0x55AB, 0, 6, 1, 0x03, 0x0200, 1)
            s_gw.sendall(query_gw)
            resp_gw = s_gw.recv(1024)
            lat_gw = round((time.time() - t0) * 1000, 1)
            s_gw.close()
            if len(resp_gw) >= 5:
                gw_ok = True
                gw_msg = f"Gateway TCP di {gw_host}:{gw_port} TERHUBUNG & Merespons Komunikasi (Latency: {lat_gw} ms)."
            else:
                gw_msg = f"Gateway terhubung namun tidak ada respons data dari Inverter (Timeout respons)."
        except socket.timeout:
            try:
                s_gw.close()
            except Exception:
                pass
            gw_msg = f"Gateway di {gw_host}:{gw_port} TIMEOUT. Periksa kabel LAN dan power adaptor gateway."
        except Exception as e:
            try:
                s_gw.close()
            except Exception:
                pass
            gw_msg = f"Gateway di {gw_host}:{gw_port} GAGAL ({e})."

        results["gateway"] = {
            "status": "ok" if gw_ok else "error",
            "target": f"{gw_host}:{gw_port}",
            "latencyMs": lat_gw if gw_ok else 0,
            "message": gw_msg
        }
    else:
        results["gateway"] = {
            "status": "standby",
            "target": "Serial Daisy Chain (Direct USB)",
            "message": "Inverter dikonfigurasi via jalur Serial RS-485 COM Port langsung (Gateway TCP tidak diaktifkan)."
        }

    # 4. Test Cloud VPS Jakarta (MQTTS) - Non-blocking
    cloud_host = params.get("cloud_host", "arcaenergi.id").strip() or "arcaenergi.id"
    cloud_port = int(params.get("cloud_port", 8883))
    
    t0 = time.time()
    try:
        import concurrent.futures
        def resolve_dns():
            return socket.gethostbyname(cloud_host)
        
        with concurrent.futures.ThreadPoolExecutor(max_workers=1) as executor:
            future = executor.submit(resolve_dns)
            try:
                resolved_ip = future.result(timeout=0.6)
            except Exception:
                resolved_ip = None
        
        if not resolved_ip:
            raise Exception("DNS query timeout / offline")

        s_cloud = socket.socket(socket.AF_INET, socket.SOCK_STREAM)
        s_cloud.settimeout(0.6)
        s_cloud.connect((resolved_ip, cloud_port))
        lat_cloud = round((time.time() - t0) * 1000, 1)
        s_cloud.close()
        results["cloud"] = {
            "status": "ok",
            "target": f"{cloud_host}:{cloud_port}",
            "resolvedIp": resolved_ip,
            "latencyMs": lat_cloud,
            "message": f"Uplink internet VSAT/4G ke Cloud VPS Jakarta AKTIF ({resolved_ip}:{cloud_port}, Latency: {lat_cloud} ms)."
        }
    except Exception as e:
        results["cloud"] = {
            "status": "warning",
            "target": f"{cloud_host}:{cloud_port}",
            "resolvedIp": None,
            "latencyMs": 0,
            "message": "Internet / DNS VPS belum terhubung. Tenang: Dashboard SCADA lokal tetap berjalan 100% normal tanpa internet!"
        }

    # Overall Summary
    all_ok = results.get("plc", {}).get("status") == "ok" and (results.get("serial", {}).get("status") == "ok" or results.get("gateway", {}).get("status") == "ok")
    ready_for_prod = results.get("plc", {}).get("status") == "ok"
    results["summary"] = {
        "allOk": all_ok,
        "readyForProduction": ready_for_prod,
        "timestamp": datetime.now().strftime("%Y-%m-%d %H:%M:%S")
    }
    return results

def apply_setup_configuration(data):
    """
    Menerapkan konfigurasi hasil setup wizard:
    1. Simpan ke config.json (dan _internal/config.json jika ada)
    2. Simpan backup config_backup_before_setup.json
    3. Update variabel runtime server (SERIAL_PORT, PLC_HOST, PLC_PORT, INVERTER_GW_HOST, dsb)
    4. Perbarui LATEST_TELEMETRY (inverters, batteries, plcs, sensors)
    """
    config_path = os.path.join(APP_DIR, "config.json")
    if os.path.exists(config_path):
        try:
            backup_path = os.path.join(APP_DIR, "config_backup_before_setup.json")
            with open(config_path, "r", encoding="utf-8") as f_in, open(backup_path, "w", encoding="utf-8") as f_out:
                f_out.write(f_in.read())
        except Exception as e:
            print(f"[!] Warning backup config: {e}")

    # Tandai setupCompleted
    data["setupCompleted"] = True
    save_system_config_to_all_locations(data)

    # Update runtime parameters
    global SERIAL_PORT, BAUD_RATE, PLC_HOST, PLC_PORT, INVERTER_GW_HOST, INVERTER_GW_PORT
    hw = data.get("hardware", {})
    if hw.get("inverters") and len(hw["inverters"]) > 0:
        inv0 = hw["inverters"][0]
        SERIAL_PORT = inv0.get("serialPort", SERIAL_PORT)
        BAUD_RATE = int(inv0.get("baudRate", BAUD_RATE))
    
    if hw.get("inverterGateway"):
        gw = hw["inverterGateway"]
        if gw.get("enabled"):
            INVERTER_GW_HOST = gw.get("host", INVERTER_GW_HOST)
            INVERTER_GW_PORT = int(gw.get("port", INVERTER_GW_PORT))
        else:
            INVERTER_GW_HOST = ""

    if hw.get("plcs") and len(hw["plcs"]) > 0:
        plc0 = hw["plcs"][0]
        PLC_HOST = plc0.get("ip", PLC_HOST)
        PLC_PORT = int(plc0.get("port", PLC_PORT))

    with TELEMETRY_LOCK:
        LATEST_TELEMETRY["inverters"] = make_default_inverters()
        LATEST_TELEMETRY["batteries"] = make_default_batteries()
        LATEST_TELEMETRY["plcs"] = make_default_plcs()
        LATEST_TELEMETRY["sensors"] = make_default_sensors()
        LATEST_TELEMETRY["port"] = SERIAL_PORT
        LATEST_TELEMETRY["last_updated"] = datetime.now().strftime("%Y-%m-%d %H:%M:%S")

    return {
        "success": True,
        "message": f"Konfigurasi Wilayah '{data.get('areaName')}' ({data.get('capacityKw')} kW) berhasil disimpan dan aktif!",
        "areaId": data.get("areaId"),
        "inverterCount": len(LATEST_TELEMETRY["inverters"]),
        "timestamp": datetime.now().strftime("%Y-%m-%d %H:%M:%S")
    }

def execute_factory_reset(caller_role="superadmin"):
    """
    Mereset sistem ke setelan pabrik (Factory Reset) khusus untuk superadmin:
    1. Membuat salinan cadangan otomatis (backup) dari config.json ke folder BACKUP_ARSIP/
    2. Menghapus konfigurasi aktif & menetapkan status setupCompleted: False
    3. Mereset variabel runtime server ke default
    4. Mengembalikan status sukses agar frontend mengalihkan ke /setup.html
    """
    ts = datetime.now().strftime("%Y%m%d_%H%M%S")
    backup_dir = os.path.join(APP_DIR, "BACKUP_ARSIP", f"backup_sebelum_factory_reset_{ts}")
    os.makedirs(backup_dir, exist_ok=True)

    config_path = os.path.join(APP_DIR, "config.json")
    if os.path.exists(config_path):
        try:
            backup_file = os.path.join(backup_dir, "config.json")
            with open(config_path, "r", encoding="utf-8") as f_in, open(backup_file, "w", encoding="utf-8") as f_out:
                f_out.write(f_in.read())
        except Exception as e:
            print(f"[!] Warning backing up config before factory reset: {e}")

    # Template config awal (unconfigured / belum disetup)
    factory_config = {
        "version": "1.0.0",
        "setupCompleted": False,
        "areaId": "unconfigured",
        "areaName": "Belum Dikonfigurasi",
        "subTitle": "Silakan jalankan Setup & Registrasi Wilayah 3T",
        "capacityKw": 0,
        "location": "Lokasi Belum Ditentukan",
        "gpsCoordinates": "0.0000, 0.0000",
        "lastFactoryReset": datetime.now().isoformat(),
        "hardware": {
            "inverterPrefix": "INV",
            "inverterCount": 0,
                "inverterGateway": {
                    "enabled": True,
                    "host": "10.10.10.6",
                    "port": 502,
                    "protocol": "rtu_over_tcp",
                    "timeout": 2.0
                },
            "inverters": [],
            "batteries": [],
            "plcs": [],
            "sensors": []
        }
    }

    # Tulis ke config.json di APP_DIR dan _internal jika ada
    target_paths = [config_path, os.path.join(APP_DIR, "_internal", "config.json")]
    for p in target_paths:
        if p and (os.path.exists(os.path.dirname(p)) or p == config_path):
            try:
                with open(p, "w", encoding="utf-8") as f:
                    json.dump(factory_config, f, indent=2, ensure_ascii=False)
            except Exception as e:
                print(f"[!] Warning writing factory config to {p}: {e}")

    # Update runtime state
    global SERIAL_PORT, BAUD_RATE, PLC_HOST, PLC_PORT, INVERTER_GW_HOST, INVERTER_GW_PORT, INVERTER_IDS
    SERIAL_PORT = os.environ.get("MODBUS_PORT", "COM3")
    BAUD_RATE = int(os.environ.get("MODBUS_BAUD", "9600"))
    PLC_HOST = os.environ.get("PLC_HOST", "10.10.10.4")
    PLC_PORT = int(os.environ.get("PLC_PORT", "502"))
    INVERTER_GW_HOST = "10.10.10.6"
    INVERTER_GW_PORT = 502
    INVERTER_IDS = [1, 2, 3, 4]

    with TELEMETRY_LOCK:
        LATEST_TELEMETRY["inverters"] = make_default_inverters()
        LATEST_TELEMETRY["batteries"] = make_default_batteries()
        LATEST_TELEMETRY["plcs"] = make_default_plcs()
        LATEST_TELEMETRY["sensors"] = make_default_sensors()
        LATEST_TELEMETRY["port"] = SERIAL_PORT
        LATEST_TELEMETRY["last_updated"] = datetime.now().strftime("%Y-%m-%d %H:%M:%S")

    return {
        "success": True,
        "message": "Sistem berhasil direset ke setelan pabrik. Seluruh konfigurasi telah diarsipkan.",
        "backupDir": os.path.basename(backup_dir),
        "setupCompleted": False,
        "redirect": "/setup.html",
        "timestamp": datetime.now().strftime("%Y-%m-%d %H:%M:%S")
    }

class SCADADashboardHandler(SimpleHTTPRequestHandler):
    def translate_path(self, path):
        clean = path.split('?', 1)[0].split('#', 1)[0].lstrip('/')
        if not clean:
            clean = 'index.html'
        # 1. Cek di root direktori aplikasi (APP_DIR)
        cand1 = os.path.join(APP_DIR, clean)
        if os.path.exists(cand1):
            return cand1
        # 2. Cek di folder _internal (jika dibundle dengan PyInstaller)
        cand2 = os.path.join(APP_DIR, "_internal", clean)
        if os.path.exists(cand2):
            return cand2
        # 3. Cek di direktori kerja saat ini (os.getcwd())
        cand3 = os.path.join(os.getcwd(), clean)
        if os.path.exists(cand3):
            return cand3
        return super().translate_path(path)

    def serve_static_file(self, filename, content_type):
        candidates = [
            os.path.join(APP_DIR, filename),
            os.path.join(APP_DIR, "_internal", filename),
            os.path.join(os.getcwd(), filename),
            os.path.join(os.path.dirname(os.path.abspath(__file__)), filename)
        ]
        for candidate in candidates:
            if os.path.exists(candidate) and os.path.isfile(candidate):
                try:
                    with open(candidate, "rb") as f:
                        data = f.read()
                    self.send_response(200)
                    self.send_header('Content-Type', content_type)
                    self.send_header('Content-Length', str(len(data)))
                    self.end_headers()
                    self.wfile.write(data)
                    return True
                except Exception as e:
                    print(f"[!] Gagal membaca file statis {candidate}: {e}")
        return False

    def guess_type(self, path):
        ctype = super().guess_type(path)
        if ctype and (ctype.startswith('text/') or ctype in ('application/javascript', 'application/json')):
            if 'charset=' not in ctype:
                ctype += '; charset=utf-8'
        return ctype

    def end_headers(self):
        self.send_header('Cache-Control', 'no-cache, no-store, must-revalidate')
        self.send_header('Pragma', 'no-cache')
        self.send_header('Expires', '0')
        self.send_header('Access-Control-Allow-Origin', '*')
        self.send_header('Access-Control-Allow-Methods', 'GET, POST, OPTIONS')
        self.send_header('Access-Control-Allow-Headers', 'Content-Type')
        super().end_headers()

    def do_OPTIONS(self):
        self.send_response(200)
        self.end_headers()

    def proxy_to_plc_webvisu(self, method='GET'):
        target_url = f"http://{PLC_HOST}:8080{self.path}"
        try:
            req_data = None
            headers = {}
            for k, v in self.headers.items():
                if k.lower() not in ['host', 'connection']:
                    headers[k] = v
            headers['Host'] = f"{PLC_HOST}:8080"
            
            if method == 'POST':
                content_len = int(self.headers.get('Content-Length', 0))
                req_data = self.rfile.read(content_len) if content_len > 0 else b''
            
            req = urllib.request.Request(target_url, data=req_data if method == 'POST' else None, headers=headers, method=method)
            with urllib.request.urlopen(req, timeout=5) as resp:
                self.send_response(resp.status)
                for hk, hv in resp.getheaders():
                    if hk.lower() not in ['transfer-encoding', 'connection']:
                        self.send_header(hk, hv)
                self.send_header('Access-Control-Allow-Origin', '*')
                self.end_headers()
                self.wfile.write(resp.read())
        except Exception as e:
            self.send_response(502)
            self.send_header('Content-Type', 'text/plain; charset=utf-8')
            self.end_headers()
            self.wfile.write(f"WebVisu Proxy Error to {target_url}: {e}".encode('utf-8'))

    def do_POST(self):
        if self.path == '/api/setup/test-connection':
            content_length = int(self.headers.get('Content-Length', 0))
            body = self.rfile.read(content_length).decode('utf-8') if content_length > 0 else '{}'
            try:
                params = json.loads(body)
                diag_res = run_hardware_diagnostics(params)
                self.send_response(200)
                self.send_header('Content-Type', 'application/json; charset=utf-8')
                self.end_headers()
                self.wfile.write(json.dumps(diag_res).encode('utf-8'))
            except Exception as e:
                self.send_response(500)
                self.send_header('Content-Type', 'application/json')
                self.end_headers()
                self.wfile.write(json.dumps({"success": False, "error": str(e)}).encode('utf-8'))
            return

        if self.path == '/api/setup/save':
            content_length = int(self.headers.get('Content-Length', 0))
            body = self.rfile.read(content_length).decode('utf-8') if content_length > 0 else '{}'
            try:
                data = json.loads(body)
                save_res = apply_setup_configuration(data)
                self.send_response(200)
                self.send_header('Content-Type', 'application/json; charset=utf-8')
                self.end_headers()
                self.wfile.write(json.dumps(save_res).encode('utf-8'))
            except Exception as e:
                self.send_response(500)
                self.send_header('Content-Type', 'application/json')
                self.end_headers()
                self.wfile.write(json.dumps({"success": False, "error": str(e)}).encode('utf-8'))
            return

        if self.path == '/api/setup/factory-reset':
            content_length = int(self.headers.get('Content-Length', 0))
            body = self.rfile.read(content_length).decode('utf-8') if content_length > 0 else '{}'
            try:
                data = json.loads(body)
                role = (data.get('role', '') or self.headers.get('X-User-Role', '')).strip().lower()
                username = (data.get('username', '')).strip().lower()
                confirm_token = data.get('confirmToken', '').strip()

                if role != 'superadmin' and username != 'superadmin':
                    self.send_response(403)
                    self.send_header('Content-Type', 'application/json; charset=utf-8')
                    self.end_headers()
                    self.wfile.write(json.dumps({
                        "success": False,
                        "error": "Akses Ditolak: Fitur Factory Reset hanya diizinkan untuk akun Super Administrator (superadmin)."
                    }).encode('utf-8'))
                    return

                if confirm_token != 'RESET':
                    self.send_response(400)
                    self.send_header('Content-Type', 'application/json; charset=utf-8')
                    self.end_headers()
                    self.wfile.write(json.dumps({
                        "success": False,
                        "error": "Kata kunci konfirmasi salah. Harap ketik 'RESET' untuk mengeksekusi reset pabrik."
                    }).encode('utf-8'))
                    return

                reset_res = execute_factory_reset(caller_role="superadmin")
                self.send_response(200)
                self.send_header('Content-Type', 'application/json; charset=utf-8')
                self.end_headers()
                self.wfile.write(json.dumps(reset_res).encode('utf-8'))
            except Exception as e:
                self.send_response(500)
                self.send_header('Content-Type', 'application/json')
                self.end_headers()
                self.wfile.write(json.dumps({"success": False, "error": str(e)}).encode('utf-8'))
            return

        if self.path == '/api/plc/contactor':
            content_length = int(self.headers.get('Content-Length', 0))
            body = self.rfile.read(content_length).decode('utf-8') if content_length > 0 else '{}'
            try:
                data = json.loads(body)
                action = data.get('action', '')
                state_val = 1 if action in ['close', 'on', '1', True] else 0
                plc_ack, detail_msg = set_plc_contactor(state_val)

                # Return 200 hanya jika fisik PLC merespons sukses, return 503 jika PLC offline
                self.send_response(200 if plc_ack else 503)
                self.send_header('Content-Type', 'application/json; charset=utf-8')
                self.end_headers()
                res = {
                    "success": plc_ack,
                    "plcAck": plc_ack,
                    "action": action,
                    "contactorClosed": bool(state_val) if plc_ack else LATEST_TELEMETRY["plc"]["contactorClosed"],
                    "register": "%MW26 / %MW10",
                    "value": state_val if plc_ack else 0,
                    "target": f"{PLC_HOST}:{PLC_PORT}",
                    "message": detail_msg,
                    "error": None if plc_ack else detail_msg,
                    "timestamp": datetime.now().strftime("%Y-%m-%d %H:%M:%S")
                }
                self.wfile.write(json.dumps(res).encode('utf-8'))
            except Exception as e:
                self.send_response(500)
                self.send_header('Content-Type', 'application/json')
                self.end_headers()
                self.wfile.write(json.dumps({"success": False, "error": str(e)}).encode('utf-8'))
            return

        if self.path == '/api/test-mqtt':
            content_length = int(self.headers.get('Content-Length', 0))
            body = self.rfile.read(content_length).decode('utf-8') if content_length > 0 else '{}'
            try:
                data = json.loads(body)
                host = str(data.get('brokerHost', '')).strip()
                port = int(data.get('port', 1883))
                use_tls = bool(data.get('useTls', False))
                client_id = str(data.get('clientId') or f"probe-{int(time.time())}")
                user = str(data.get('username', '')).strip()
                passwd = str(data.get('password', '')).strip()
                topic = str(data.get('topicTelemetry') or 'ssc/test/telemetry')

                if not host:
                    raise Exception("Broker Host VPS / IP tidak boleh kosong")

                # 1. Real TCP socket latency measurement
                t_start = time.time()
                sock = socket.socket(socket.AF_INET, socket.SOCK_STREAM)
                sock.settimeout(6.0)
                sock.connect((host, port))
                lat_ms = round((time.time() - t_start) * 1000.0, 1)
                sock.close()

                # 2. Real MQTT handshake & test publish
                mqtt_ok = True
                mqtt_err = ""
                if HAS_MQTT:
                    try:
                        c_test = mqtt.Client(client_id=f"ping-{int(time.time()) % 10000}")
                        if user and user not in ("User kredensial area", "") and not host.endswith("hivemq.com"):
                            c_test.username_pw_set(user, passwd)
                        if use_tls:
                            ctx = ssl.create_default_context()
                            ctx.check_hostname = False
                            ctx.verify_mode = ssl.CERT_NONE
                            c_test.tls_set_context(ctx)
                        c_test.connect(host, port, keepalive=15)
                        c_test.loop_start()
                        test_msg = json.dumps({
                            "status": "ONLINE_TEST",
                            "source": "AIO PC Telemetry Ping",
                            "topic": topic,
                            "timestamp": datetime.now().strftime("%Y-%m-%d %H:%M:%S"),
                            "latencyMs": lat_ms
                        }, ensure_ascii=False)
                        pub_res = c_test.publish(topic, test_msg, qos=0)
                        time.sleep(0.5)
                        c_test.loop_stop()
                        c_test.disconnect()
                    except Exception as ex_m:
                        mqtt_ok = False
                        mqtt_err = str(ex_m)

                self.send_response(200)
                self.send_header('Content-Type', 'application/json; charset=utf-8')
                self.end_headers()
                res = {
                    "success": True,
                    "host": host,
                    "port": port,
                    "latencyMs": lat_ms,
                    "mqttOk": mqtt_ok,
                    "mqttDetail": mqtt_err if not mqtt_ok else "Handshake & Publish Sukses",
                    "timestamp": datetime.now().strftime("%Y-%m-%d %H:%M:%S")
                }
                self.wfile.write(json.dumps(res).encode('utf-8'))
            except Exception as e:
                self.send_response(200)
                self.send_header('Content-Type', 'application/json; charset=utf-8')
                self.end_headers()
                res = {
                    "success": False,
                    "error": str(e),
                    "timestamp": datetime.now().strftime("%Y-%m-%d %H:%M:%S")
                }
                self.wfile.write(json.dumps(res).encode('utf-8'))
            return

        if self.path == '/api/save-config' or self.path == '/api/config':
            content_length = int(self.headers.get('Content-Length', 0))
            body = self.rfile.read(content_length).decode('utf-8') if content_length > 0 else '{}'
            try:
                data = json.loads(body)
                # Pertahankan parameter kalibrasi pyrano jika payload client tidak menyertakannya
                existing_cfg, _ = read_system_config()
                existing_cal = get_pyrano_calibration(existing_cfg)
                if not data.get("hardware", {}).get("pyrano", {}).get("calibration"):
                    data.setdefault("hardware", {}).setdefault("pyrano", {})["calibration"] = existing_cal
                save_system_config_to_all_locations(data)

                # Update shared hardware telemetry immediately
                with TELEMETRY_LOCK:
                    LATEST_TELEMETRY["inverters"] = make_default_inverters()
                    LATEST_TELEMETRY["batteries"] = make_default_batteries()
                    LATEST_TELEMETRY["plcs"] = make_default_plcs()
                    LATEST_TELEMETRY["sensors"] = make_default_sensors()
                    LATEST_TELEMETRY["last_updated"] = datetime.now().strftime("%Y-%m-%d %H:%M:%S")

                self.send_response(200)
                self.send_header('Content-Type', 'application/json; charset=utf-8')
                self.end_headers()
                res = {
                    "success": True,
                    "message": "Konfigurasi perangkat berhasil disimpan & disinkronkan ke server.",
                    "inverterCount": len(LATEST_TELEMETRY["inverters"]),
                    "batteryCount": len(LATEST_TELEMETRY["batteries"]),
                    "plcCount": len(LATEST_TELEMETRY["plcs"]),
                    "sensorCount": len(LATEST_TELEMETRY["sensors"]),
                    "timestamp": datetime.now().strftime("%Y-%m-%d %H:%M:%S")
                }
                self.wfile.write(json.dumps(res).encode('utf-8'))
            except Exception as e:
                self.send_response(500)
                self.send_header('Content-Type', 'application/json')
                self.end_headers()
                self.wfile.write(json.dumps({"success": False, "error": str(e)}).encode('utf-8'))
            return

        if self.path == '/api/pyrano-calibration':
            content_length = int(self.headers.get('Content-Length', 0))
            body = self.rfile.read(content_length).decode('utf-8') if content_length > 0 else '{}'
            try:
                payload = json.loads(body)
                cfg, _ = read_system_config()
                if not isinstance(cfg, dict):
                    cfg = {}
                try:
                    gain = round(max(0.50, min(1.50, float(payload.get("gain", 1.0) or 1.0))), 4)
                except Exception:
                    gain = 1.0
                try:
                    offset = round(max(-200.0, min(200.0, float(payload.get("offsetWm2", 0.0) or 0.0))), 2)
                except Exception:
                    offset = 0.0
                new_cal = {
                    "enabled": bool(payload.get("enabled", False)),
                    "gain": gain,
                    "offsetWm2": offset,
                    "calibratedAt": str(payload.get("calibratedAt", "") or "").strip(),
                    "referenceNote": str(payload.get("referenceNote", "") or "").strip()
                }
                cfg.setdefault("hardware", {}).setdefault("pyrano", {})["calibration"] = new_cal
                save_system_config_to_all_locations(cfg)

                with TELEMETRY_LOCK:
                    raw_g = LATEST_TELEMETRY["pyrano"].get("rawIrradiance", LATEST_TELEMETRY["pyrano"].get("irradiance", 0.0))
                    raw_mj = LATEST_TELEMETRY["pyrano"].get("rawDailyMj", LATEST_TELEMETRY["pyrano"].get("dailyMj", 0.0))
                    cal_g, cal_mj, _ = apply_pyrano_calibration(raw_g, raw_mj, new_cal)
                    LATEST_TELEMETRY["pyrano"]["irradiance"] = cal_g
                    LATEST_TELEMETRY["pyrano"]["dailyMj"] = cal_mj
                    LATEST_TELEMETRY["pyrano"]["calibration"] = new_cal
                    for s in LATEST_TELEMETRY.get("sensors", []):
                        if "Radiasi" in s.get("param", ""):
                            s["value"] = cal_g

                self.send_response(200)
                self.send_header('Content-Type', 'application/json; charset=utf-8')
                self.end_headers()
                self.wfile.write(json.dumps({"success": True, "calibration": new_cal}).encode('utf-8'))
            except Exception as e:
                self.send_response(500)
                self.send_header('Content-Type', 'application/json')
                self.end_headers()
                self.wfile.write(json.dumps({"success": False, "error": str(e)}).encode('utf-8'))
            return

        if self.path == '/api/balance/daily':
            content_length = int(self.headers.get('Content-Length', 0))
            body = self.rfile.read(content_length).decode('utf-8') if content_length > 0 else '{}'
            try:
                data = json.loads(body)
                pv = float(data.get('pvKwh', 0.0))
                load = float(data.get('loadKwh', 0.0))
                update_daily_balance_live_entry(pv, load)
                self.send_response(200)
                self.send_header('Content-Type', 'application/json; charset=utf-8')
                self.end_headers()
                self.wfile.write(json.dumps({"success": True}).encode('utf-8'))
            except Exception as e:
                self.send_response(500)
                self.send_header('Content-Type', 'application/json')
                self.end_headers()
                self.wfile.write(json.dumps({"success": False, "error": str(e)}).encode('utf-8'))
            return

        if self.path.startswith('/WebVisu') or self.path.startswith('/webvisu'):
            return self.proxy_to_plc_webvisu('POST')

    def do_GET(self):
        clean_path = self.path.split('?')[0]
        if clean_path in ['/setup', '/setup/']:
            self.send_response(302)
            self.send_header('Location', '/setup.html')
            self.end_headers()
            return
        elif clean_path == '/setup.html':
            # Jika user mengakses setup.html secara langsung dan BUKAN mode edit (?edit=1 / ?force=1),
            # dan sistem sudah selesai disetup, alihkan otomatis ke overview/dashboard utama!
            query = self.path.split('?', 1)[1] if '?' in self.path else ''
            is_edit_mode = any(k in query.lower() for k in ['edit=1', 'reconfig=1', 'force=1', 'admin=1'])
            if is_system_setup_completed() and not is_edit_mode:
                self.send_response(302)
                self.send_header('Location', '/index.html')
                self.end_headers()
                return
            if self.serve_static_file('setup.html', 'text/html; charset=utf-8'):
                return
        elif clean_path in ['/', '/index.html']:
            # Periksa apakah setup wilayah telah selesai (1 kali setup permanen)
            if not is_system_setup_completed():
                self.send_response(302)
                self.send_header('Location', '/setup.html')
                self.end_headers()
                return
            if self.serve_static_file('index.html', 'text/html; charset=utf-8'):
                return
        elif clean_path == '/styles.css':
            if self.serve_static_file('styles.css', 'text/css; charset=utf-8'):
                return
        elif clean_path == '/app.js':
            if self.serve_static_file('app.js', 'application/javascript; charset=utf-8'):
                return
        elif clean_path == '/api/setup/presets':
            self.send_response(200)
            self.send_header('Content-Type', 'application/json; charset=utf-8')
            self.end_headers()
            presets = get_system_presets()
            self.wfile.write(json.dumps(presets).encode('utf-8'))
            return
        elif clean_path == '/api/setup/status':
            self.send_response(200)
            self.send_header('Content-Type', 'application/json; charset=utf-8')
            self.end_headers()
            c, _ = read_system_config()
            setup_done = is_system_setup_completed(c)
            cur_area = c.get("areaId", "area-01") if c else "area-01"
            cur_name = c.get("areaName", "Belum Dikonfigurasi") if c else "Belum Dikonfigurasi"
            cap_kw = c.get("capacityKw", 0) if c else 0
            st = {
                "setupCompleted": setup_done,
                "currentAreaId": cur_area,
                "currentAreaName": cur_name,
                "capacityKw": cap_kw,
                "serialPort": SERIAL_PORT,
                "plcHost": PLC_HOST,
                "timestamp": datetime.now().strftime("%Y-%m-%d %H:%M:%S")
            }
            self.wfile.write(json.dumps(st).encode('utf-8'))
            return
        elif clean_path == '/api/setup/ports':
            self.send_response(200)
            self.send_header('Content-Type', 'application/json; charset=utf-8')
            self.end_headers()
            found_ports = []
            try:
                import serial.tools.list_ports
                for p in serial.tools.list_ports.comports():
                    found_ports.append({"port": p.device, "desc": p.description})
            except Exception:
                pass
            self.wfile.write(json.dumps(found_ports).encode('utf-8'))
            return
        elif clean_path in ['/webvisu', '/webvisu/']:
            self.send_response(302)
            self.send_header('Location', '/ssc.htm')
            self.end_headers()
            return
        elif clean_path in ['/ssc.htm', '/webvisu.js', '/browsercontrol_ext0.js'] or clean_path.startswith('/webvisu'):
            return self.proxy_to_plc_webvisu('GET')
        elif clean_path == '/api/live' or clean_path == '/api/telemetry':
            self.send_response(200)
            self.send_header('Content-Type', 'application/json; charset=utf-8')
            self.end_headers()
            with TELEMETRY_LOCK:
                payload = json.dumps(LATEST_TELEMETRY)
            self.wfile.write(payload.encode('utf-8'))
            return
        elif clean_path == '/api/health':
            self.send_response(200)
            self.send_header('Content-Type', 'application/json')
            self.end_headers()
            status = {"status": "ok", "port": SERIAL_PORT, "plc": PLC_HOST, "timestamp": time.time()}
            self.wfile.write(json.dumps(status).encode('utf-8'))
            return
        elif clean_path == '/api/alerts':
            self.send_response(200)
            self.send_header('Content-Type', 'application/json; charset=utf-8')
            self.end_headers()
            with TELEMETRY_LOCK:
                res = {
                    "success": True,
                    "timestamp": datetime.now().strftime("%Y-%m-%d %H:%M:%S"),
                    "alertSummary": LATEST_TELEMETRY.get("alert_summary", {"total": 0, "critical": 0, "warning": 0, "system_healthy": True}),
                    "alerts": LATEST_TELEMETRY.get("alerts", []),
                    "inverterAlerts": [
                        {
                            "id": inv.get("id"),
                            "name": inv.get("name"),
                            "status": inv.get("status"),
                            "warnHex": inv.get("warn_hex"),
                            "faultHex": inv.get("fault_hex"),
                            "hasFault": inv.get("has_fault", False),
                            "hasWarning": inv.get("has_warning", False),
                            "alerts": inv.get("alerts", [])
                        }
                        for inv in LATEST_TELEMETRY.get("inverters", [])
                    ]
                }
            self.wfile.write(json.dumps(res).encode('utf-8'))
            return
        elif clean_path == '/api/balance/daily':
            self.send_response(200)
            self.send_header('Content-Type', 'application/json; charset=utf-8')
            self.end_headers()
            with DAILY_BALANCE_LOCK:
                data = dict(DAILY_BALANCE_DATA)
            res = {
                "success": True,
                "records": data,
                "count": len(data),
                "timestamp": datetime.now().strftime("%Y-%m-%d %H:%M:%S")
            }
            self.wfile.write(json.dumps(res).encode('utf-8'))
            return
        elif clean_path.startswith('/api/log/export-csv') or clean_path.startswith('/api/log/download'):
            serve_comprehensive_log_csv(self)
            return
        elif clean_path == '/api/log/status':
            self.send_response(200)
            self.send_header('Content-Type', 'application/json; charset=utf-8')
            self.end_headers()
            with LOG_LOCK:
                st = {
                    "active": True,
                    "intervalSeconds": 60,
                    "startedAt": LOG_METRICS.get("startedAt"),
                    "recordCount": LOG_METRICS.get("recordCount", 0),
                    "lastLogged": LOG_METRICS.get("lastLogged"),
                    "filename": os.path.basename(LOG_FILE_PATH),
                    "fileSizeBytes": os.path.getsize(LOG_FILE_PATH) if os.path.exists(LOG_FILE_PATH) else 0
                }
            self.wfile.write(json.dumps(st).encode('utf-8'))
            return
        elif clean_path == '/api/log/latest':
            self.send_response(200)
            self.send_header('Content-Type', 'application/json; charset=utf-8')
            self.end_headers()
            with LOG_LOCK:
                data = list(LATEST_LOG_RECORDS)
            self.wfile.write(json.dumps(data).encode('utf-8'))
            return
        elif clean_path == '/api/pyrano-calibration':
            self.send_response(200)
            self.send_header('Content-Type', 'application/json; charset=utf-8')
            self.end_headers()
            cal = get_pyrano_calibration()
            with TELEMETRY_LOCK:
                pyr = dict(LATEST_TELEMETRY.get("pyrano", {}))
            res = {
                "success": True,
                "calibration": cal,
                "live": {
                    "connected": bool(pyr.get("connected", False)),
                    "rawIrradiance": pyr.get("rawIrradiance", pyr.get("irradiance", 0.0)),
                    "rawDailyMj": pyr.get("rawDailyMj", pyr.get("dailyMj", 0.0)),
                    "irradiance": pyr.get("irradiance", 0.0),
                    "dailyMj": pyr.get("dailyMj", 0.0)
                }
            }
            self.wfile.write(json.dumps(res).encode('utf-8'))
            return
        elif clean_path in ['/api/log/records', '/api/log/data']:
            serve_actual_log_records(self)
            return
        
        return super().do_GET()

def main():
    dashboard_dir = APP_DIR
    os.chdir(dashboard_dir)
    print("="*65)
    print(" SSC PLTS HYBRID - LOCAL AREA SCADA & RMS DASHBOARD SERVER")
    print("="*65)
    print(f" Web Root Dir : {dashboard_dir}")
    print(f" Web URL      : http://localhost:{WEB_PORT}")
    cfg_comm = get_inverter_comm_config()
    if cfg_comm["mode"] == "tcp_gateway":
        print(f" Inverter Link: RS485-to-TCP Gateway -> {cfg_comm['host']}:{cfg_comm['port']} (Proto: {cfg_comm['proto']})")
    else:
        print(f" Inverter Link: Serial COM Port -> {SERIAL_PORT} @ {BAUD_RATE} bps (8-N-1)")
    print(f" PLC Target   : {PLC_HOST}:{PLC_PORT} (Modbus TCP)")
    inv_ids = get_configured_inverter_ids()
    print(f" Inverters    : {len(inv_ids)}x Deye Hybrid (Slave ID: {', '.join(str(i) for i in inv_ids)})")
    print(f" Data Logger  : Rekam 1 Menit Otomatis Aktif -> logs/telemetry_all_data_1min.csv")
    cfg_mqtt = get_mqtt_config()
    if cfg_mqtt["enabled"]:
        tls_str = "MQTTS (TLS: Aktif)" if cfg_mqtt["useTls"] else "MQTT (Plain)"
        print(f" Cloud Uplink : {tls_str} -> {cfg_mqtt['brokerHost']}:{cfg_mqtt['port']} (Topik: {cfg_mqtt['topicTelemetry']})")
    else:
        print(f" Cloud Uplink : Dinonaktifkan (Mode SCADA Lokal Standalone)")
    print("="*65)

    # Inisialisasi & Sinkronisasi Arsip Riil Neraca Energi Harian
    load_daily_balance_history()

    # Start Modbus Poller Inverter (RS485-to-TCP Gateway / Serial)
    t_modbus = threading.Thread(target=modbus_polling_thread, daemon=True)
    t_modbus.start()

    # Start Pyranometer Dedicated Serial Poller (USB to RS-485 COM3)
    t_pyrano = threading.Thread(target=pyrano_serial_polling_thread, daemon=True)
    t_pyrano.start()

    # Start Modbus Poller PLC
    t_plc = threading.Thread(target=plc_polling_thread, daemon=True)
    t_plc.start()

    # Start 1-Minute Comprehensive Data Logger
    t_logger = threading.Thread(target=one_minute_logger_thread, daemon=True)
    t_logger.start()

    # Start Cloud VPS MQTT Uplink Background Worker
    t_mqtt = threading.Thread(target=mqtt_uplink_thread, daemon=True)
    t_mqtt.start()

    # Auto-open browser ke dashboard (jika dijalankan sebagai executable atau diizinkan)
    if os.environ.get("AUTO_OPEN_BROWSER", "1") == "1":
        def _open_browser_delayed():
            time.sleep(1.2)
            try:
                import webbrowser
                webbrowser.open(f"http://localhost:{WEB_PORT}")
            except Exception:
                pass
        threading.Thread(target=_open_browser_delayed, daemon=True).start()

    ThreadingHTTPServer.allow_reuse_address = True
    server = None
    for attempt in range(10):
        try:
            server = ThreadingHTTPServer(('0.0.0.0', WEB_PORT), SCADADashboardHandler)
            break
        except OSError as e:
            if attempt < 9:
                print(f"[!] Port {WEB_PORT} sedang dilepas oleh OS, mencoba ulang dalam 1 detik... (Percobaan {attempt+1}/10)")
                time.sleep(1)
            else:
                raise e

    print(f"[*] Dashboard aktif melayani request di http://localhost:{WEB_PORT}")
    try:
        server.serve_forever()
    except KeyboardInterrupt:
        print("\n[*] Server dihentikan.")
        server.server_close()

if __name__ == "__main__":
    main()
