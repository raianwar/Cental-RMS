#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
=============================================================================
CENTRAL CLOUD RMS WEB SERVER — 7 AREA PLTS HYBRID 3T (1.1 MWp FLEET)
PT. Surya Semesta Cemerlang (SSC) - Tri Mitra Otomasi (TMO)
=============================================================================
Fitur Utama:
1. Web Server HTTP Multi-Thread (default port 8090) menyajikan Dashboard Pusat
   & REST API Fleet Monitoring.
2. Dual-Mode MQTT Receiver:
   - Mode External Broker: Jika env MQTT_BROKER_HOST diset (Mosquitto/EMQX VPS),
     terhubung sebagai subscriber paho-mqtt ke topik 'ssc/+/+/telemetry'.
   - Mode Built-in Mini MQTT Broker (default lokal): Mendengarkan langsung di
     port 1883 untuk menerima publish MQTT v3.1.1 dari ke-7 PC Area secara
     simultan tanpa perlu install broker tambahan. Jika port 1883 sudah dipakai
     Mosquitto lokal, otomatis fallback subscribe ke localhost:1883.
3. Database SQLite (data/central_rms.db):
   - Menyimpan snapshot terakhir per area (area_latest)
   - Menyimpan log time-series agregat (telemetry_history) tiap 60 detik
   - Menyimpan log alarm lintas area (alerts_log)
4. Fallback HTTP POST Ingest (/api/ingest) dengan format JSON identik MQTT.
=============================================================================
"""

import os
import sys
import io
import csv
import json
import time
import socket
import struct
import sqlite3
import threading
import mimetypes
from datetime import datetime, timedelta
from urllib.parse import urlparse, parse_qs
from http.server import ThreadingHTTPServer, BaseHTTPRequestHandler

try:
    import paho.mqtt.client as paho_mqtt
    HAS_PAHO = True
except ImportError:
    HAS_PAHO = False

# Windows console UTF-8 safeguard
if sys.platform == "win32":
    try:
        sys.stdout.reconfigure(encoding="utf-8", errors="replace")
        sys.stderr.reconfigure(encoding="utf-8", errors="replace")
    except Exception:
        pass

BASE_DIR = os.path.dirname(os.path.abspath(__file__))
PUBLIC_DIR = os.path.join(BASE_DIR, "public")
DATA_DIR = os.path.join(BASE_DIR, "data")
REGISTRY_PATH = os.path.join(BASE_DIR, "areas_registry.json")
DB_PATH = os.environ.get("CENTRAL_DB_PATH", os.path.join(DATA_DIR, "central_rms.db"))

HTTP_HOST = os.environ.get("CENTRAL_HTTP_HOST", "0.0.0.0")
HTTP_PORT = int(os.environ.get("CENTRAL_HTTP_PORT", "8090"))

MQTT_BROKER_HOST = os.environ.get("MQTT_BROKER_HOST", "").strip()
MQTT_BROKER_PORT = int(os.environ.get("MQTT_BROKER_PORT", "1883"))
MQTT_BROKER_USER = os.environ.get("MQTT_BROKER_USER", "").strip()
MQTT_BROKER_PASS = os.environ.get("MQTT_BROKER_PASS", "").strip()
MQTT_USE_TLS = os.environ.get("MQTT_USE_TLS", "false").lower() in ("1", "true", "yes")
MQTT_SUBSCRIBE_TOPIC = os.environ.get("MQTT_SUBSCRIBE_TOPIC", "ssc/#")

# Batas detik sebelum sebuah area dianggap OFFLINE jika tidak ada paket masuk
AREA_OFFLINE_TIMEOUT_SEC = int(os.environ.get("AREA_OFFLINE_TIMEOUT_SEC", "90"))
HISTORY_SAMPLE_INTERVAL_SEC = int(os.environ.get("HISTORY_SAMPLE_INTERVAL_SEC", "60"))
HISTORY_RETENTION_DAYS = int(os.environ.get("HISTORY_RETENTION_DAYS", "30"))
HISTORY_PRUNE_INTERVAL_SEC = int(os.environ.get("HISTORY_PRUNE_INTERVAL_SEC", "21600"))

os.makedirs(DATA_DIR, exist_ok=True)
os.makedirs(PUBLIC_DIR, exist_ok=True)


# =============================================================================
# 1. LOAD REGISTRY 7 AREA
# =============================================================================
def load_registry():
    with open(REGISTRY_PATH, "r", encoding="utf-8") as f:
        return json.load(f)


REGISTRY = load_registry()
AREA_META_BY_ID = {a["areaId"]: a for a in REGISTRY.get("areas", [])}
TOPIC_TO_AREA_ID = {}
for a in REGISTRY.get("areas", []):
    if a.get("topicTelemetry"):
        TOPIC_TO_AREA_ID[a["topicTelemetry"].lower()] = a["areaId"]
    if a.get("topicStatus"):
        TOPIC_TO_AREA_ID[a["topicStatus"].lower()] = a["areaId"]


# =============================================================================
# 2. SQLITE STORAGE MANAGER
# =============================================================================
class CentralDatabase:
    def __init__(self, db_path):
        self.db_path = db_path
        self.lock = threading.Lock()
        self._init_schema()

    def _connect(self):
        conn = sqlite3.connect(self.db_path, check_same_thread=False)
        conn.row_factory = sqlite3.Row
        return conn

    def _init_schema(self):
        with self.lock:
            conn = self._connect()
            try:
                cur = conn.cursor()
                cur.execute("""
                    CREATE TABLE IF NOT EXISTS area_latest (
                        area_id TEXT PRIMARY KEY,
                        updated_epoch REAL NOT NULL,
                        updated_at TEXT NOT NULL,
                        pv_kw REAL DEFAULT 0,
                        inv_kw REAL DEFAULT 0,
                        load_kw REAL DEFAULT 0,
                        today_pv_kwh REAL DEFAULT 0,
                        today_load_kwh REAL DEFAULT 0,
                        avg_soc REAL DEFAULT 0,
                        bat_kw REAL DEFAULT 0,
                        irradiance REAL DEFAULT 0,
                        ambient_temp REAL DEFAULT 0,
                        contactor_closed INTEGER DEFAULT 0,
                        alert_count INTEGER DEFAULT 0,
                        critical_count INTEGER DEFAULT 0,
                        payload_json TEXT NOT NULL
                    )
                """)
                cur.execute("""
                    CREATE TABLE IF NOT EXISTS telemetry_history (
                        id INTEGER PRIMARY KEY AUTOINCREMENT,
                        area_id TEXT NOT NULL,
                        epoch REAL NOT NULL,
                        ts TEXT NOT NULL,
                        pv_kw REAL DEFAULT 0,
                        load_kw REAL DEFAULT 0,
                        avg_soc REAL DEFAULT 0,
                        bat_kw REAL DEFAULT 0,
                        irradiance REAL DEFAULT 0,
                        today_pv_kwh REAL DEFAULT 0,
                        today_load_kwh REAL DEFAULT 0,
                        pv_volt REAL DEFAULT 0,
                        pv_curr REAL DEFAULT 0,
                        inv_volt REAL DEFAULT 0,
                        inv_curr REAL DEFAULT 0,
                        inv_kw REAL DEFAULT 0,
                        bat_volt REAL DEFAULT 0,
                        bat_curr REAL DEFAULT 0,
                        bat_temp REAL DEFAULT 0,
                        load_volt REAL DEFAULT 0,
                        load_curr REAL DEFAULT 0,
                        cum_load_kwh REAL DEFAULT 0,
                        pr_pct REAL DEFAULT 0
                    )
                """)
                # Migrasi aman untuk DB lama agar mendukung seluruh kolom Format Butir 5
                for col_def in [
                    "pv_volt REAL DEFAULT 0", "pv_curr REAL DEFAULT 0",
                    "inv_volt REAL DEFAULT 0", "inv_curr REAL DEFAULT 0", "inv_kw REAL DEFAULT 0",
                    "bat_volt REAL DEFAULT 0", "bat_curr REAL DEFAULT 0", "bat_temp REAL DEFAULT 0",
                    "load_volt REAL DEFAULT 0", "load_curr REAL DEFAULT 0",
                    "cum_load_kwh REAL DEFAULT 0", "pr_pct REAL DEFAULT 0"
                ]:
                    try:
                        cur.execute(f"ALTER TABLE telemetry_history ADD COLUMN {col_def}")
                    except sqlite3.OperationalError:
                        pass
                cur.execute("""
                    CREATE INDEX IF NOT EXISTS idx_hist_area_epoch
                    ON telemetry_history (area_id, epoch DESC)
                """)
                cur.execute("""
                    CREATE INDEX IF NOT EXISTS idx_hist_epoch
                    ON telemetry_history (epoch DESC)
                """)
                cur.execute("""
                    CREATE TABLE IF NOT EXISTS alerts_log (
                        id INTEGER PRIMARY KEY AUTOINCREMENT,
                        area_id TEXT NOT NULL,
                        ts TEXT NOT NULL,
                        epoch REAL NOT NULL,
                        severity TEXT NOT NULL,
                        code TEXT,
                        device TEXT,
                        message TEXT
                    )
                """)
                cur.execute("""
                    CREATE INDEX IF NOT EXISTS idx_alerts_epoch
                    ON alerts_log (epoch DESC)
                """)
                conn.commit()
            finally:
                conn.close()

    def upsert_latest(self, area_id, metrics, payload_dict):
        now_epoch = metrics["updatedEpoch"]
        now_str = metrics["updatedAt"]
        payload_json = json.dumps(payload_dict, ensure_ascii=False)
        with self.lock:
            conn = self._connect()
            try:
                conn.execute("""
                    INSERT INTO area_latest (
                        area_id, updated_epoch, updated_at,
                        pv_kw, inv_kw, load_kw, today_pv_kwh, today_load_kwh,
                        avg_soc, bat_kw, irradiance, ambient_temp,
                        contactor_closed, alert_count, critical_count, payload_json
                    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
                    ON CONFLICT(area_id) DO UPDATE SET
                        updated_epoch=excluded.updated_epoch,
                        updated_at=excluded.updated_at,
                        pv_kw=excluded.pv_kw,
                        inv_kw=excluded.inv_kw,
                        load_kw=excluded.load_kw,
                        today_pv_kwh=excluded.today_pv_kwh,
                        today_load_kwh=excluded.today_load_kwh,
                        avg_soc=excluded.avg_soc,
                        bat_kw=excluded.bat_kw,
                        irradiance=excluded.irradiance,
                        ambient_temp=excluded.ambient_temp,
                        contactor_closed=excluded.contactor_closed,
                        alert_count=excluded.alert_count,
                        critical_count=excluded.critical_count,
                        payload_json=excluded.payload_json
                """, (
                    area_id, now_epoch, now_str,
                    metrics["pvKw"], metrics["invKw"], metrics["loadKw"],
                    metrics["todayPvKwh"], metrics["todayLoadKwh"],
                    metrics["avgSoc"], metrics["batKw"],
                    metrics["irradiance"], metrics["ambientTemp"],
                    1 if metrics["contactorClosed"] else 0,
                    metrics["alertCount"], metrics["criticalCount"],
                    payload_json
                ))
                conn.commit()
            finally:
                conn.close()

    def insert_history(self, area_id, metrics):
        with self.lock:
            conn = self._connect()
            try:
                conn.execute("""
                    INSERT INTO telemetry_history (
                        area_id, epoch, ts, pv_kw, load_kw, avg_soc,
                        bat_kw, irradiance, today_pv_kwh, today_load_kwh,
                        pv_volt, pv_curr, inv_volt, inv_curr, inv_kw,
                        bat_volt, bat_curr, bat_temp, load_volt, load_curr,
                        cum_load_kwh, pr_pct
                    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
                """, (
                    area_id, metrics["updatedEpoch"], metrics["updatedAt"],
                    metrics["pvKw"], metrics["loadKw"], metrics["avgSoc"],
                    metrics["batKw"], metrics["irradiance"],
                    metrics["todayPvKwh"], metrics["todayLoadKwh"],
                    metrics.get("pvVolt", 0.0), metrics.get("pvCurr", 0.0),
                    metrics.get("invVolt", 0.0), metrics.get("invCurr", 0.0), metrics.get("invKw", 0.0),
                    metrics.get("avgBatVolt", 0.0), metrics.get("batCurr", 0.0), metrics.get("avgBatTemp", 0.0),
                    metrics.get("loadVolt", 0.0), metrics.get("loadCurr", 0.0),
                    metrics.get("cumLoadKwh", 0.0), metrics.get("performanceRatioPct", 0.0)
                ))
                conn.commit()
            finally:
                conn.close()

    def load_all_latest(self):
        with self.lock:
            conn = self._connect()
            try:
                rows = conn.execute("SELECT * FROM area_latest").fetchall()
                result = {}
                for r in rows:
                    try:
                        payload = json.loads(r["payload_json"])
                    except Exception:
                        payload = {}
                    result[r["area_id"]] = {
                        "updatedEpoch": r["updated_epoch"],
                        "updatedAt": r["updated_at"],
                        "payload": payload
                    }
                return result
            finally:
                conn.close()

    def prune_old_history(self, retention_days=HISTORY_RETENTION_DAYS, vacuum_if_deleted=True):
        """Hapus data historis & log alarm yang lebih tua dari batas retensi (default 30 hari)."""
        days = max(1, int(retention_days or 30))
        cutoff_epoch = time.time() - (days * 86400)
        cutoff_ts = datetime.fromtimestamp(cutoff_epoch).strftime("%Y-%m-%d %H:%M:%S")
        deleted_tel = 0
        deleted_alt = 0
        with self.lock:
            conn = self._connect()
            try:
                c1 = conn.execute("DELETE FROM telemetry_history WHERE epoch < ?", (cutoff_epoch,))
                deleted_tel = c1.rowcount if c1.rowcount and c1.rowcount > 0 else 0
                c2 = conn.execute("DELETE FROM alerts_log WHERE epoch < ?", (cutoff_epoch,))
                deleted_alt = c2.rowcount if c2.rowcount and c2.rowcount > 0 else 0
                conn.commit()
                if vacuum_if_deleted and (deleted_tel + deleted_alt) > 0:
                    conn.execute("VACUUM")
            finally:
                conn.close()
        return {
            "retentionDays": days,
            "cutoffTs": cutoff_ts,
            "deletedTelemetry": deleted_tel,
            "deletedAlerts": deleted_alt,
        }

    def get_history_series(self, area_id=None, hours=24):
        """Kembalikan seri grafik ter-bucket rapi + statistik ringkasan (rentang 1 jam s/d 30 hari)."""
        hrs = max(1, min(720, int(hours or 24)))
        if hrs <= 1:
            bucket_sec = 60 if area_id else 120
        elif hrs <= 6:
            bucket_sec = 300
        elif hrs <= 24:
            bucket_sec = 600
        elif hrs <= 168:
            bucket_sec = 3600
        else:
            bucket_sec = 10800

        since_epoch = time.time() - (hrs * 3600)
        with self.lock:
            conn = self._connect()
            try:
                if area_id:
                    rows = conn.execute(
                        """
                        SELECT
                            CAST(epoch / ? AS INTEGER) AS bkt,
                            MAX(ts) AS full_ts,
                            AVG(pv_kw) AS pv_kw,
                            AVG(load_kw) AS load_kw,
                            AVG(CASE WHEN avg_soc > 0 THEN avg_soc END) AS avg_soc,
                            AVG(bat_kw) AS bat_kw,
                            AVG(CASE WHEN irradiance >= 0 THEN irradiance END) AS irradiance,
                            MAX(today_pv_kwh) AS today_pv_kwh,
                            MAX(today_load_kwh) AS today_load_kwh
                        FROM telemetry_history
                        WHERE area_id = ? AND epoch >= ?
                        GROUP BY bkt
                        ORDER BY bkt ASC
                        """,
                        (bucket_sec, area_id, since_epoch),
                    ).fetchall()
                    stat_row = conn.execute(
                        """
                        SELECT
                            MAX(pv_kw) AS peak_pv,
                            MAX(load_kw) AS peak_load,
                            MAX(irradiance) AS peak_ghi,
                            AVG(CASE WHEN avg_soc > 0 THEN avg_soc END) AS avg_soc,
                            MIN(CASE WHEN avg_soc > 0 THEN avg_soc END) AS min_soc,
                            MAX(CASE WHEN avg_soc > 0 THEN avg_soc END) AS max_soc,
                            MIN(ts) AS first_ts,
                            MAX(ts) AS last_ts
                        FROM telemetry_history
                        WHERE area_id = ? AND epoch >= ?
                        """,
                        (area_id, since_epoch),
                    ).fetchone()
                else:
                    # Rata-rata per area per bucket dulu, baru dijumlah lintas area (hilangkan zig-zag tulis asinkron)
                    rows = conn.execute(
                        """
                        SELECT
                            bkt,
                            MAX(full_ts) AS full_ts,
                            SUM(area_pv) AS pv_kw,
                            SUM(area_load) AS load_kw,
                            AVG(area_soc) AS avg_soc,
                            SUM(area_bat) AS bat_kw,
                            AVG(CASE WHEN area_ghi > 0 THEN area_ghi END) AS irradiance,
                            SUM(area_pv_kwh) AS today_pv_kwh,
                            SUM(area_load_kwh) AS today_load_kwh
                        FROM (
                            SELECT
                                CAST(epoch / ? AS INTEGER) AS bkt,
                                area_id,
                                MAX(ts) AS full_ts,
                                AVG(pv_kw) AS area_pv,
                                AVG(load_kw) AS area_load,
                                AVG(CASE WHEN avg_soc > 0 THEN avg_soc END) AS area_soc,
                                AVG(bat_kw) AS area_bat,
                                AVG(irradiance) AS area_ghi,
                                MAX(today_pv_kwh) AS area_pv_kwh,
                                MAX(today_load_kwh) AS area_load_kwh
                            FROM telemetry_history
                            WHERE epoch >= ?
                            GROUP BY bkt, area_id
                        )
                        GROUP BY bkt
                        ORDER BY bkt ASC
                        """,
                        (bucket_sec, since_epoch),
                    ).fetchall()
                    stat_row = None
            finally:
                conn.close()

        series = []
        for r in rows:
            raw_ts = (r["full_ts"] or "")[:16]
            if len(raw_ts) >= 16:
                label = raw_ts[11:16] if hrs <= 24 else f"{raw_ts[8:10]}/{raw_ts[5:7]} {raw_ts[11:16]}"
            else:
                label = raw_ts
            series.append({
                "ts": label,
                "fullTs": raw_ts,
                "pvKw": round(float(r["pv_kw"] or 0.0), 2),
                "loadKw": round(float(r["load_kw"] or 0.0), 2),
                "avgSoc": round(float(r["avg_soc"]), 1) if r["avg_soc"] is not None else 0.0,
                "batKw": round(float(r["bat_kw"] or 0.0), 2),
                "irradiance": round(float(r["irradiance"]), 0) if r["irradiance"] is not None else 0.0,
                "todayPvKwh": round(float(r["today_pv_kwh"] or 0.0), 1),
                "todayLoadKwh": round(float(r["today_load_kwh"] or 0.0), 1),
            })

        if stat_row is not None and area_id:
            stats = {
                "peakPvKw": round(float(stat_row["peak_pv"] or 0.0), 2),
                "peakLoadKw": round(float(stat_row["peak_load"] or 0.0), 2),
                "peakIrradiance": round(float(stat_row["peak_ghi"] or 0.0), 0),
                "avgSoc": round(float(stat_row["avg_soc"]), 1) if stat_row["avg_soc"] is not None else 0.0,
                "minSoc": round(float(stat_row["min_soc"]), 1) if stat_row["min_soc"] is not None else 0.0,
                "maxSoc": round(float(stat_row["max_soc"]), 1) if stat_row["max_soc"] is not None else 0.0,
                "pointCount": len(series),
                "firstTs": (stat_row["first_ts"] or "")[:16],
                "lastTs": (stat_row["last_ts"] or "")[:16],
            }
        else:
            socs = [p["avgSoc"] for p in series if p["avgSoc"] > 0]
            stats = {
                "peakPvKw": round(max((p["pvKw"] for p in series), default=0.0), 2),
                "peakLoadKw": round(max((p["loadKw"] for p in series), default=0.0), 2),
                "peakIrradiance": round(max((p["irradiance"] for p in series), default=0.0), 0),
                "avgSoc": round(sum(socs) / len(socs), 1) if socs else 0.0,
                "minSoc": round(min(socs), 1) if socs else 0.0,
                "maxSoc": round(max(socs), 1) if socs else 0.0,
                "pointCount": len(series),
                "firstTs": series[0]["fullTs"] if series else "",
                "lastTs": series[-1]["fullTs"] if series else "",
            }

        return {
            "hours": hrs,
            "areaId": area_id,
            "retentionDays": HISTORY_RETENTION_DAYS,
            "bucketMinutes": int(bucket_sec // 60),
            "stats": stats,
            "series": series,
        }

    def get_area_history(self, area_id=None, hours=24, limit=240):
        since_epoch = time.time() - (hours * 3600)
        with self.lock:
            conn = self._connect()
            try:
                if area_id:
                    rows = conn.execute("""
                        SELECT area_id, epoch, ts, pv_kw, load_kw, avg_soc, bat_kw, irradiance
                        FROM telemetry_history
                        WHERE area_id = ? AND epoch >= ?
                        ORDER BY epoch ASC
                        LIMIT ?
                    """, (area_id, since_epoch, limit)).fetchall()
                else:
                    rows = conn.execute("""
                        SELECT area_id, epoch, ts, pv_kw, load_kw, avg_soc, bat_kw, irradiance
                        FROM telemetry_history
                        WHERE epoch >= ?
                        ORDER BY epoch ASC
                        LIMIT ?
                    """, (since_epoch, limit * 7)).fetchall()
                return [dict(r) for r in rows]
            finally:
                conn.close()

    def get_history_range(self, start_ts=None, end_ts=None, area_ids=None, limit=50000):
        clauses = []
        params = []
        if start_ts:
            clauses.append("ts >= ?")
            params.append(start_ts)
        if end_ts:
            clauses.append("ts <= ?")
            params.append(end_ts)
        if area_ids:
            placeholders = ",".join("?" for _ in area_ids)
            clauses.append(f"area_id IN ({placeholders})")
            params.extend(area_ids)
        where_sql = ("WHERE " + " AND ".join(clauses)) if clauses else ""
        sql = f"""
            SELECT area_id, epoch, ts, pv_kw, load_kw, avg_soc, bat_kw,
                   irradiance, today_pv_kwh, today_load_kwh,
                   pv_volt, pv_curr, inv_volt, inv_curr, inv_kw,
                   bat_volt, bat_curr, bat_temp, load_volt, load_curr,
                   cum_load_kwh, pr_pct
            FROM telemetry_history
            {where_sql}
            ORDER BY ts ASC, area_id ASC
            LIMIT ?
        """
        params.append(limit)
        with self.lock:
            conn = self._connect()
            try:
                rows = conn.execute(sql, tuple(params)).fetchall()
                return [dict(r) for r in rows]
            finally:
                conn.close()


# =============================================================================
# 3. IN-MEMORY FLEET STATE MANAGER
# =============================================================================
class FleetStateManager:
    def __init__(self, db: CentralDatabase):
        self.db = db
        self.lock = threading.Lock()
        self.areas_live = {}          # area_id -> normalized dict + raw payload
        self.last_history_epoch = {}  # area_id -> float
        self.recent_fleet_points = [] # rolling in-memory fleet trend points (10s interval, max 120)
        self.last_fleet_point_epoch = 0.0
        self.total_packets = 0
        self.server_started_at = datetime.now().strftime("%Y-%m-%d %H:%M:%S")
        self.mqtt_status = {
            "mode": "initializing",
            "broker": "",
            "connected": False,
            "connectedClients": 0,
            "totalPackets": 0,
            "lastPacketAt": None
        }
        self._bootstrap_from_db()

    def _bootstrap_from_db(self):
        saved = self.db.load_all_latest()
        for area_id, rec in saved.items():
            if area_id in AREA_META_BY_ID and rec.get("payload"):
                metrics = self._extract_metrics(area_id, rec["payload"], rec["updatedEpoch"], rec["updatedAt"])
                self.areas_live[area_id] = {
                    "metrics": metrics,
                    "payload": rec["payload"]
                }

    def resolve_area_id(self, topic, payload):
        # 1. Dari payload.areaId atau payload.site.areaId
        aid = payload.get("areaId") or payload.get("site", {}).get("areaId")
        if aid and aid in AREA_META_BY_ID:
            return aid
        # 2. Dari topic mapping persis
        t_low = (topic or "").strip().lower()
        if t_low in TOPIC_TO_AREA_ID:
            return TOPIC_TO_AREA_ID[t_low]
        # 3. Fuzzy match nama desa di topic (mis. ssc/w3/labobar/telemetry)
        for a in REGISTRY.get("areas", []):
            slug = a["topicTelemetry"].split("/")[2].lower() if "/" in a.get("topicTelemetry", "") else ""
            if slug and slug in t_low:
                return a["areaId"]
        return aid or "unknown"

    def _extract_metrics(self, area_id, data, now_epoch, now_str):
        summary = data.get("summary", {}) if isinstance(data, dict) else {}
        pm = data.get("pm2230", {}) if isinstance(data, dict) else {}
        plc = data.get("plc", {}) if isinstance(data, dict) else {}
        weather = data.get("weather", {}) if isinstance(data, dict) else {}
        inverters = data.get("inverters", []) if isinstance(data, dict) else []
        batteries = data.get("batteries", []) if isinstance(data, dict) else []
        alerts = data.get("alerts", []) if isinstance(data, dict) else []
        alert_sum = data.get("alertSummary", {}) if isinstance(data, dict) else {}

        pv_kw = float(summary.get("totalPvKw", summary.get("pvPowerKw", 0.0)) or 0.0)
        inv_kw = float(summary.get("totalInvKw", summary.get("invPowerKw", 0.0)) or 0.0)
        today_pv_kwh = float(summary.get("todayKwh", summary.get("dailySolarKwh", 0.0)) or 0.0)
        load_kw = float(summary.get("loadKw", summary.get("loadPowerKw", pm.get("activePowerKw", 0.0))) or 0.0)
        today_load_kwh = float(summary.get("loadTodayKwh", pm.get("todayKwh", 0.0)) or 0.0)
        cum_load_kwh = float(summary.get("loadCumulativeKwh", pm.get("totalKwh", pm.get("cumKwh", 0.0))) or 0.0)
        avg_soc = float(summary.get("avgSoc", summary.get("avgBatterySoc", 0.0)) or 0.0)
        bat_kw = float(summary.get("batNetKw", summary.get("totalBatteryKw", 0.0)) or 0.0)

        # Fallback hitung dari array inverters jika summary 0
        if inverters and pv_kw == 0.0 and inv_kw == 0.0:
            active_invs = [i for i in inverters if i.get("connected")]
            if active_invs:
                inv_kw = sum(float(i.get("powerKw", 0.0) or 0.0) for i in active_invs)
                pv_kw = sum(
                    sum(float(s.get("p", 0.0) or 0.0) for s in i.get("strings", []))
                    for i in active_invs
                )
                if today_pv_kwh == 0.0:
                    today_pv_kwh = sum(float(i.get("todayKwh", 0.0) or 0.0) for i in active_invs)

        if batteries and avg_soc == 0.0:
            active_bats = [b for b in batteries if b.get("connected")]
            if active_bats:
                avg_soc = sum(float(b.get("soc", 0.0) or 0.0) for b in active_bats) / len(active_bats)
                bat_kw = sum(float(b.get("powerKw", 0.0) or 0.0) for b in active_bats)

        inv_online = sum(1 for i in inverters if i.get("connected"))
        active_invs_all = [i for i in inverters if i.get("connected")]
        pv_str_v = [float(s.get("v", 0.0) or 0.0) for i in active_invs_all for s in i.get("strings", []) if float(s.get("v", 0.0) or 0.0) > 0]
        pv_str_i = sum(float(s.get("i", 0.0) or 0.0) for i in active_invs_all for s in i.get("strings", []))
        inv_ac_v = [float(v or 0.0) for i in active_invs_all for v in i.get("gridV", []) if float(v or 0.0) > 0]
        inv_ac_i = sum(float(c or 0.0) for i in active_invs_all for c in i.get("gridI", []))
        pv_volt = round(sum(pv_str_v) / len(pv_str_v), 1) if pv_str_v else 0.0
        pv_curr = round(pv_str_i, 1)
        inv_volt = round(sum(inv_ac_v) / len(inv_ac_v), 1) if inv_ac_v else 0.0
        inv_curr = round(inv_ac_i, 1)

        bat_online = sum(1 for b in batteries if b.get("connected"))
        active_bats_all = [b for b in batteries if b.get("connected")]
        bat_curr_tot = round(sum(float(b.get("current", 0.0) or 0.0) for b in active_bats_all), 1)
        pm_vln = [float(v or 0.0) for v in pm.get("vLn", []) if float(v or 0.0) > 0]
        pm_curr = [float(c or 0.0) for c in (pm.get("current", [])[:3])]
        load_volt = round(sum(pm_vln) / len(pm_vln), 1) if pm_vln else 0.0
        load_curr = round(sum(pm_curr), 1) if pm_curr else 0.0
        bat_temps = [float(b.get("temp", 0.0) or 0.0) for b in active_bats_all if float(b.get("temp", 0.0) or 0.0) > 0]
        bat_volts = [float(b.get("volt", 0.0) or 0.0) for b in active_bats_all if float(b.get("volt", 0.0) or 0.0) > 0]
        bat_sohs = [float(b.get("soh", 0.0) or 0.0) for b in active_bats_all if float(b.get("soh", 0.0) or 0.0) > 0]
        avg_bat_temp = round(sum(bat_temps) / len(bat_temps), 1) if bat_temps else 0.0
        max_bat_temp = round(max(bat_temps), 1) if bat_temps else 0.0
        avg_bat_volt = round(sum(bat_volts) / len(bat_volts), 1) if bat_volts else 0.0
        avg_soh = round(sum(bat_sohs) / len(bat_sohs), 1) if bat_sohs else (98.5 if bat_online > 0 else 0.0)
        has_bat_alarm = any(str(b.get("alarm", "NORMAL")).upper() not in ("NORMAL", "OK", "NONE", "") for b in active_bats_all)

        if bat_online == 0:
            bat_health_status = "OFFLINE"
        elif has_bat_alarm or max_bat_temp >= 45.0:
            bat_health_status = "ALARM"
        elif avg_soc < 20.0 or max_bat_temp >= 40.0 or (avg_soh > 0 and avg_soh < 80.0):
            bat_health_status = "PERHATIAN"
        else:
            bat_health_status = "SEHAT"

        contactor_closed = bool(plc.get("contactorClosed", summary.get("contactorClosed", False)))
        contactor_status = summary.get("contactorStatus") or ("ON (Closed)" if contactor_closed else "OFF (Open)")
        if not plc.get("connected", False) and summary.get("contactorStatus") in (None, "", "UNKNOWN"):
            contactor_status = "PLC OFFLINE"

        irradiance = float(weather.get("irradiance", 0.0) or 0.0)
        ambient_temp = float(weather.get("temp", 0.0) or 0.0)
        humidity = float(weather.get("humidity", 0.0) or 0.0)
        wind_speed = float(weather.get("windSpeed", 0.0) or 0.0)
        daily_mj = float(weather.get("dailyMj", 0.0) or 0.0)
        daily_insol_kwh_m2 = round(daily_mj / 3.6, 2) if daily_mj > 0 else 0.0

        # Klasifikasi cuaca berdasarkan radiasi GHI
        weather_conn = bool(weather.get("connected", False)) or irradiance > 0 or ambient_temp > 0
        if not weather_conn:
            weather_cond = "Offline"
        elif irradiance >= 700:
            weather_cond = "Cerah Terik"
        elif irradiance >= 350:
            weather_cond = "Cerah Berawan"
        elif irradiance >= 100:
            weather_cond = "Berawan / Mendung"
        else:
            weather_cond = "Gelap / Malam"

        # Performa PLTS (Specific Yield, PR %, Capacity Factor %)
        cap_kw = float(AREA_META_BY_ID.get(area_id, {}).get("capacityKw", 160.0) or 160.0)
        specific_yield = round(today_pv_kwh / cap_kw, 2) if cap_kw > 0 else 0.0
        cap_factor_pct = round(min(100.0, (pv_kw / cap_kw) * 100.0), 1) if cap_kw > 0 else 0.0
        if daily_insol_kwh_m2 > 0.1 and today_pv_kwh > 0:
            pr_pct = round(min(100.0, (today_pv_kwh / (cap_kw * daily_insol_kwh_m2)) * 100.0), 1)
        elif irradiance >= 50.0 and pv_kw > 0:
            pr_pct = round(min(100.0, (pv_kw / (cap_kw * (irradiance / 1000.0))) * 100.0), 1)
        else:
            pr_pct = 0.0

        alert_count = int(alert_sum.get("total", len(alerts)) or 0)
        critical_count = int(alert_sum.get("critical", 0) or 0)
        warning_count = int(alert_sum.get("warning", 0) or 0)

        return {
            "areaId": area_id,
            "updatedEpoch": now_epoch,
            "updatedAt": now_str,
            "pvKw": round(pv_kw, 2),
            "pvVolt": pv_volt,
            "pvCurr": pv_curr,
            "invKw": round(inv_kw, 2),
            "invVolt": inv_volt,
            "invCurr": inv_curr,
            "loadKw": round(load_kw, 2),
            "loadVolt": load_volt,
            "loadCurr": load_curr,
            "todayPvKwh": round(today_pv_kwh, 1),
            "todayLoadKwh": round(today_load_kwh, 1),
            "cumLoadKwh": round(cum_load_kwh, 1),
            "netEnergyTodayKwh": round(today_pv_kwh - today_load_kwh, 1),
            "avgSoc": round(avg_soc, 1),
            "avgSoh": avg_soh,
            "avgBatTemp": avg_bat_temp,
            "maxBatTemp": max_bat_temp,
            "avgBatVolt": avg_bat_volt,
            "batCurr": bat_curr_tot,
            "batHealthStatus": bat_health_status,
            "batKw": round(bat_kw, 2),
            "invOnline": inv_online,
            "invTotal": len(inverters) or AREA_META_BY_ID.get(area_id, {}).get("inverterCount", 4),
            "batOnline": bat_online,
            "batTotal": len(batteries) or AREA_META_BY_ID.get(area_id, {}).get("inverterCount", 4),
            "plcConnected": bool(plc.get("connected", False)),
            "pmConnected": bool(pm.get("connected", False)),
            "weatherConnected": weather_conn,
            "weatherCondition": weather_cond,
            "contactorClosed": contactor_closed,
            "contactorStatus": contactor_status,
            "irradiance": round(irradiance, 0),
            "ambientTemp": round(ambient_temp, 1),
            "humidity": round(humidity, 1),
            "windSpeed": round(wind_speed, 1),
            "dailyInsolationKwhM2": daily_insol_kwh_m2,
            "specificYield": specific_yield,
            "performanceRatioPct": pr_pct,
            "capacityFactorPct": cap_factor_pct,
            "alertCount": alert_count,
            "criticalCount": critical_count,
            "warningCount": warning_count,
            "hardwareLinkStatus": summary.get("linkStatus", "UNKNOWN")
        }

    def ingest(self, topic, payload_dict, source="mqtt"):
        if not isinstance(payload_dict, dict):
            return None
        t_low = (topic or "").strip().lower()

        # Abaikan topik kontrol & ACK agar tidak menimpa data telemetri
        if t_low.endswith("/control") or "/control/" in t_low:
            return None

        area_id = self.resolve_area_id(topic, payload_dict)
        if area_id not in AREA_META_BY_ID:
            return None

        # Tangani topik LWT / Birth Status (ssc/<cluster>/<desa>/status)
        if t_low.endswith("/status"):
            if source == "mqtt-retained":
                return area_id
            st_val = str(payload_dict.get("status", "")).upper()
            if st_val == "OFFLINE":
                with self.lock:
                    if area_id in self.areas_live:
                        # Majukan umur mendekati batas timeout (6 detik grace period jika reconnect instan)
                        self.areas_live[area_id]["metrics"]["updatedEpoch"] = min(
                            self.areas_live[area_id]["metrics"]["updatedEpoch"],
                            time.time() - (AREA_OFFLINE_TIMEOUT_SEC - 6)
                        )
                        self.areas_live[area_id]["metrics"]["hardwareLinkStatus"] = "OFFLINE (LWT)"
                print(f"[MQTT LWT] {area_id} melaporkan OFFLINE ({payload_dict.get('reason', 'disconnected')})")
            return area_id

        now_epoch = time.time()
        now_str = datetime.now().strftime("%Y-%m-%d %H:%M:%S")
        metrics = self._extract_metrics(area_id, payload_dict, now_epoch, now_str)

        with self.lock:
            self.total_packets += 1
            self.mqtt_status["totalPackets"] = self.total_packets
            self.mqtt_status["lastPacketAt"] = now_str
            self.areas_live[area_id] = {
                "metrics": metrics,
                "payload": payload_dict,
                "source": source
            }
            should_save_hist = (now_epoch - self.last_history_epoch.get(area_id, 0.0)) >= HISTORY_SAMPLE_INTERVAL_SEC
            if should_save_hist:
                self.last_history_epoch[area_id] = now_epoch

        # Simpan ke SQLite di luar in-memory lock
        try:
            self.db.upsert_latest(area_id, metrics, payload_dict)
            if should_save_hist:
                self.db.insert_history(area_id, metrics)
        except Exception as e:
            print(f"[DB ERROR] Gagal simpan telemetri {area_id}: {e}")

        # Rekam titik tren live fleet tiap 10 detik untuk grafik halus real-time
        if (now_epoch - self.last_fleet_point_epoch) >= 10.0:
            self.last_fleet_point_epoch = now_epoch
            snap = self.get_fleet_snapshot()
            s = snap["summary"]
            with self.lock:
                self.recent_fleet_points.append({
                    "ts": now_str[11:19],
                    "epoch": now_epoch,
                    "pvKw": s["totalPvKw"],
                    "loadKw": s["totalLoadKw"],
                    "avgSoc": s["avgFleetSoc"],
                    "irradiance": s["avgFleetIrradiance"]
                })
                if len(self.recent_fleet_points) > 120:
                    self.recent_fleet_points = self.recent_fleet_points[-120:]

        return area_id

    def get_fleet_snapshot(self):
        now_epoch = time.time()
        areas_out = []
        tot_cap = 0.0
        tot_bat_cap_kwh = 0.0
        tot_pv = 0.0
        tot_inv = 0.0
        tot_load = 0.0
        tot_pv_kwh = 0.0
        tot_load_kwh = 0.0
        tot_bat_kw = 0.0
        soc_list = []
        soh_list = []
        bat_temp_list = []
        irrad_list = []
        amb_temp_list = []
        hum_list = []
        wind_list = []
        insol_list = []
        pr_list = []
        total_inv_online = 0
        total_inv_installed = 0
        total_bat_online = 0
        total_bat_installed = 0
        contactors_on = 0
        weather_online_count = 0
        online_count = 0
        total_alerts = 0
        total_critical = 0
        total_warning = 0

        cluster_stats = {
            "W3": {"id": "W3", "name": "Klaster W3 (Maluku)", "total": 0, "online": 0, "capacityKw": 0.0, "pvKw": 0.0, "loadKw": 0.0},
            "W5": {"id": "W5", "name": "Klaster W5 (NTB/NTT)", "total": 0, "online": 0, "capacityKw": 0.0, "pvKw": 0.0, "loadKw": 0.0}
        }

        with self.lock:
            live_copy = dict(self.areas_live)
            mqtt_copy = dict(self.mqtt_status)

        for meta in REGISTRY.get("areas", []):
            aid = meta["areaId"]
            cl = meta.get("cluster", "W3")
            cap = float(meta.get("capacityKw", 0.0))
            bat_cap = float(meta.get("batteryCapacityKwh", 409.6))
            inv_cnt = int(meta.get("inverterCount", 4))
            tot_cap += cap
            tot_bat_cap_kwh += bat_cap
            total_inv_installed += inv_cnt
            total_bat_installed += inv_cnt
            if cl in cluster_stats:
                cluster_stats[cl]["total"] += 1
                cluster_stats[cl]["capacityKw"] += cap

            rec = live_copy.get(aid)
            if rec:
                m = rec["metrics"]
                age_sec = max(0.0, now_epoch - m["updatedEpoch"])
                is_online = age_sec <= AREA_OFFLINE_TIMEOUT_SEC
            else:
                m = None
                age_sec = None
                is_online = False

            if is_online and m:
                online_count += 1
                tot_pv += m["pvKw"]
                tot_inv += m["invKw"]
                tot_load += m["loadKw"]
                tot_pv_kwh += m["todayPvKwh"]
                tot_load_kwh += m["todayLoadKwh"]
                tot_bat_kw += m["batKw"]
                total_inv_online += int(m.get("invOnline", 0))
                total_bat_online += int(m.get("batOnline", 0))
                if m.get("contactorClosed"):
                    contactors_on += 1
                if m.get("avgSoc", 0) > 0:
                    soc_list.append(m["avgSoc"])
                if m.get("avgSoh", 0) > 0:
                    soh_list.append(m["avgSoh"])
                if m.get("avgBatTemp", 0) > 0:
                    bat_temp_list.append(m["avgBatTemp"])
                if m.get("weatherConnected"):
                    weather_online_count += 1
                    irrad_list.append(m.get("irradiance", 0.0))
                    if m.get("ambientTemp", 0) > 0:
                        amb_temp_list.append(m["ambientTemp"])
                    if m.get("humidity", 0) > 0:
                        hum_list.append(m["humidity"])
                    wind_list.append(m.get("windSpeed", 0.0))
                    if m.get("dailyInsolationKwhM2", 0) > 0:
                        insol_list.append(m["dailyInsolationKwhM2"])
                if m.get("performanceRatioPct", 0) > 0:
                    pr_list.append(m["performanceRatioPct"])
                total_alerts += m["alertCount"]
                total_critical += m["criticalCount"]
                total_warning += m["warningCount"]

                if cl in cluster_stats:
                    cluster_stats[cl]["online"] += 1
                    cluster_stats[cl]["pvKw"] = round(cluster_stats[cl]["pvKw"] + m["pvKw"], 2)
                    cluster_stats[cl]["loadKw"] = round(cluster_stats[cl]["loadKw"] + m["loadKw"], 2)

            # Tentukan health state kartu & pin peta
            if not is_online:
                health = "offline"
            elif m["criticalCount"] > 0:
                health = "critical"
            elif m["warningCount"] > 0 or m["avgSoc"] < 20.0:
                health = "warning"
            else:
                health = "online"

            areas_out.append({
                "areaId": aid,
                "areaName": meta["areaName"],
                "cluster": cl,
                "timezone": meta.get("timezone", "Asia/Jayapura" if cl == "W3" else "Asia/Makassar"),
                "tzLabel": meta.get("tzLabel", "WIT" if cl == "W3" else "WITA"),
                "subTitle": meta["subTitle"],
                "location": meta["location"],
                "capacityKw": cap,
                "batteryCapacityKwh": bat_cap,
                "lat": meta["lat"],
                "lng": meta["lng"],
                "topicTelemetry": meta["topicTelemetry"],
                "online": is_online,
                "health": health,
                "ageSeconds": round(age_sec, 1) if age_sec is not None else None,
                "lastUpdated": m["updatedAt"] if m else None,
                "metrics": m if (is_online and m) else {
                    "pvKw": 0.0, "invKw": 0.0, "loadKw": 0.0,
                    "todayPvKwh": m["todayPvKwh"] if m else 0.0,
                    "todayLoadKwh": m["todayLoadKwh"] if m else 0.0,
                    "netEnergyTodayKwh": m["netEnergyTodayKwh"] if m else 0.0,
                    "avgSoc": m["avgSoc"] if m else 0.0,
                    "avgSoh": 0.0, "avgBatTemp": 0.0, "maxBatTemp": 0.0, "avgBatVolt": 0.0,
                    "batHealthStatus": "OFFLINE",
                    "batKw": 0.0,
                    "invOnline": 0, "invTotal": inv_cnt,
                    "batOnline": 0, "batTotal": inv_cnt,
                    "plcConnected": False, "pmConnected": False, "weatherConnected": False,
                    "weatherCondition": "Offline",
                    "contactorClosed": False, "contactorStatus": "OFFLINE",
                    "irradiance": 0.0, "ambientTemp": 0.0, "humidity": 0.0,
                    "windSpeed": 0.0, "dailyInsolationKwhM2": 0.0,
                    "specificYield": 0.0, "performanceRatioPct": 0.0, "capacityFactorPct": 0.0,
                    "alertCount": 0, "criticalCount": 0, "warningCount": 0
                }
            })

        avg_fleet_soc = round(sum(soc_list) / len(soc_list), 1) if soc_list else 0.0
        avg_fleet_soh = round(sum(soh_list) / len(soh_list), 1) if soh_list else 0.0
        avg_fleet_bat_temp = round(sum(bat_temp_list) / len(bat_temp_list), 1) if bat_temp_list else 0.0
        max_fleet_bat_temp = round(max(bat_temp_list), 1) if bat_temp_list else 0.0
        avg_fleet_irrad = round(sum(irrad_list) / len(irrad_list), 0) if irrad_list else 0.0
        avg_fleet_temp = round(sum(amb_temp_list) / len(amb_temp_list), 1) if amb_temp_list else 0.0
        avg_fleet_hum = round(sum(hum_list) / len(hum_list), 1) if hum_list else 0.0
        avg_fleet_wind = round(sum(wind_list) / len(wind_list), 1) if wind_list else 0.0
        avg_fleet_insol = round(sum(insol_list) / len(insol_list), 2) if insol_list else 0.0
        avg_fleet_pr = round(sum(pr_list) / len(pr_list), 1) if pr_list else 0.0
        fleet_specific_yield = round(tot_pv_kwh / tot_cap, 2) if tot_cap > 0 else 0.0

        return {
            "fleetName": REGISTRY.get("fleetName"),
            "organization": REGISTRY.get("organization"),
            "serverTime": datetime.now().strftime("%Y-%m-%d %H:%M:%S"),
            "serverStartedAt": self.server_started_at,
            "mqtt": mqtt_copy,
            "summary": {
                "totalAreas": len(areas_out),
                "onlineAreas": online_count,
                "offlineAreas": len(areas_out) - online_count,
                "totalCapacityKw": round(tot_cap, 1),
                "totalBatteryCapacityKwh": round(tot_bat_cap_kwh, 2),
                "totalPvKw": round(tot_pv, 2),
                "totalInvKw": round(tot_inv, 2),
                "totalLoadKw": round(tot_load, 2),
                "totalTodayPvKwh": round(tot_pv_kwh, 1),
                "totalTodayLoadKwh": round(tot_load_kwh, 1),
                "fleetNetTodayKwh": round(tot_pv_kwh - tot_load_kwh, 1),
                "avgFleetSoc": avg_fleet_soc,
                "avgFleetSoh": avg_fleet_soh,
                "avgFleetBatTemp": avg_fleet_bat_temp,
                "maxFleetBatTemp": max_fleet_bat_temp,
                "totalBatKw": round(tot_bat_kw, 2),
                "avgFleetIrradiance": avg_fleet_irrad,
                "avgFleetTemp": avg_fleet_temp,
                "avgFleetHumidity": avg_fleet_hum,
                "avgFleetWind": avg_fleet_wind,
                "avgFleetInsolation": avg_fleet_insol,
                "weatherOnlineCount": weather_online_count,
                "avgFleetPrPct": avg_fleet_pr,
                "fleetSpecificYield": fleet_specific_yield,
                "utilizationPct": round((tot_pv / tot_cap * 100.0), 1) if tot_cap > 0 else 0.0,
                "totalInvOnline": total_inv_online,
                "totalInvInstalled": total_inv_installed,
                "totalBatOnline": total_bat_online,
                "totalBatInstalled": total_bat_installed,
                "contactorsOn": contactors_on,
                "totalAlerts": total_alerts,
                "criticalAlerts": total_critical,
                "warningAlerts": total_warning
            },
            "clusters": list(cluster_stats.values()),
            "areas": areas_out
        }

    def get_area_detail(self, area_id):
        meta = AREA_META_BY_ID.get(area_id)
        if not meta:
            return None
        with self.lock:
            rec = self.areas_live.get(area_id)
        now_epoch = time.time()
        is_online = False
        if rec:
            age_sec = max(0.0, now_epoch - rec["metrics"]["updatedEpoch"])
            is_online = age_sec <= AREA_OFFLINE_TIMEOUT_SEC
        else:
            age_sec = None

        history = self.db.get_area_history(area_id=area_id, hours=12, limit=120)
        return {
            "meta": meta,
            "online": is_online,
            "ageSeconds": round(age_sec, 1) if age_sec is not None else None,
            "metrics": rec["metrics"] if rec else None,
            "payload": rec["payload"] if rec else None,
            "history": history
        }


# =============================================================================
# 4. DUAL-MODE MQTT ENGINE (BUILT-IN MINI BROKER + EXTERNAL SUBSCRIBER)
# =============================================================================
class BuiltInMqttBroker:
    """Mini MQTT v3.1.1 Broker terintegrasi untuk menerima uplink 7 Area secara langsung."""
    def __init__(self, state_mgr: FleetStateManager, host="0.0.0.0", port=1883):
        self.state = state_mgr
        self.host = host
        self.port = port
        self.running = True
        self.sock = None
        self.clients = set()
        self.lock = threading.Lock()

    @staticmethod
    def _parse_var_len(buf, offset):
        mult = 1
        val = 0
        while True:
            if offset >= len(buf):
                return None, offset
            b = buf[offset]
            offset += 1
            val += (b & 127) * mult
            mult *= 128
            if (b & 128) == 0:
                return val, offset
            if mult > 128 * 128 * 128:
                return None, offset

    def _handle_client(self, conn, addr):
        with self.lock:
            self.clients.add(conn)
            self.state.mqtt_status["connectedClients"] = len(self.clients)
        buf = bytearray()
        conn.settimeout(90.0)
        try:
            while self.running:
                try:
                    chunk = conn.recv(16384)
                except socket.timeout:
                    continue
                if not chunk:
                    break
                buf.extend(chunk)

                while len(buf) >= 2:
                    pkt_type = buf[0] >> 4
                    rem_len, start_idx = self._parse_var_len(buf, 1)
                    if rem_len is None:
                        break
                    total_len = start_idx + rem_len
                    if len(buf) < total_len:
                        break
                    pkt = bytes(buf[:total_len])
                    del buf[:total_len]

                    if pkt_type == 1:  # CONNECT
                        conn.sendall(b"\x20\x02\x00\x00")
                    elif pkt_type == 8:  # SUBSCRIBE
                        if len(pkt) >= start_idx + 2:
                            msg_id = pkt[start_idx:start_idx + 2]
                            conn.sendall(b"\x90\x03" + msg_id + b"\x00")
                    elif pkt_type == 12:  # PINGREQ
                        conn.sendall(b"\xd0\x00")
                    elif pkt_type == 3:  # PUBLISH
                        flags = pkt[0] & 0x0F
                        qos = (flags >> 1) & 0x03
                        curr = start_idx
                        if curr + 2 > len(pkt):
                            continue
                        topic_len = struct.unpack(">H", pkt[curr:curr + 2])[0]
                        curr += 2
                        topic = pkt[curr:curr + topic_len].decode("utf-8", errors="ignore")
                        curr += topic_len
                        if qos > 0 and curr + 2 <= len(pkt):
                            msg_id = pkt[curr:curr + 2]
                            curr += 2
                            conn.sendall(b"\x40\x02" + msg_id)
                        payload_str = pkt[curr:].decode("utf-8", errors="ignore")
                        try:
                            data = json.loads(payload_str)
                            self.state.ingest(topic, data, source="mqtt-builtin")
                        except Exception:
                            pass
                    elif pkt_type == 14:  # DISCONNECT
                        return
        except Exception:
            pass
        finally:
            with self.lock:
                self.clients.discard(conn)
                self.state.mqtt_status["connectedClients"] = len(self.clients)
            try:
                conn.close()
            except Exception:
                pass

    def start(self):
        self.sock = socket.socket(socket.AF_INET, socket.SOCK_STREAM)
        self.sock.setsockopt(socket.SOL_SOCKET, socket.SO_REUSEADDR, 1)
        self.sock.bind((self.host, self.port))
        self.sock.listen(64)
        self.state.mqtt_status.update({
            "mode": "built-in-broker",
            "broker": f"0.0.0.0:{self.port} (Built-in Mini MQTT Broker)",
            "connected": True
        })
        print(f"[MQTT] Built-in Mini Broker aktif di port {self.port} (siap terima uplink 7 Area)")

        def _accept_loop():
            while self.running:
                try:
                    conn, addr = self.sock.accept()
                    threading.Thread(target=self._handle_client, args=(conn, addr), daemon=True).start()
                except Exception:
                    if not self.running:
                        break
                    time.sleep(0.2)

        threading.Thread(target=_accept_loop, daemon=True).start()


def start_external_mqtt_subscriber(state_mgr: FleetStateManager, host, port):
    if not HAS_PAHO:
        print("[MQTT WARNING] paho-mqtt tidak terinstal, tidak bisa subscribe ke external broker.")
        state_mgr.mqtt_status.update({"mode": "error", "broker": f"{host}:{port}", "connected": False})
        return

    def on_connect(client, userdata, flags, rc, properties=None):
        rc_val = rc.value if hasattr(rc, "value") else rc
        if rc_val == 0:
            print(f"[MQTT] Terhubung ke External Broker {host}:{port}, subscribe '{MQTT_SUBSCRIBE_TOPIC}'")
            client.subscribe(MQTT_SUBSCRIBE_TOPIC, qos=0)
            state_mgr.mqtt_status.update({
                "mode": "external-broker",
                "broker": f"{host}:{port}",
                "connected": True
            })
        else:
            print(f"[MQTT] Gagal koneksi ke {host}:{port}, rc={rc_val}")
            state_mgr.mqtt_status["connected"] = False

    def on_disconnect(client, userdata, *args):
        state_mgr.mqtt_status["connected"] = False

    def on_message(client, userdata, msg):
        try:
            state_mgr.mqtt_status["connected"] = True
            payload_str = msg.payload.decode("utf-8", errors="ignore")
            data = json.loads(payload_str)
            src = "mqtt-retained" if getattr(msg, "retain", False) else "mqtt-external"
            state_mgr.ingest(msg.topic, data, source=src)
        except Exception:
            pass

    cid = f"ssc-central-rms-{os.getpid()}"
    try:
        client = paho_mqtt.Client(paho_mqtt.CallbackAPIVersion.VERSION2, client_id=cid)
    except Exception:
        client = paho_mqtt.Client(client_id=cid)

    if MQTT_BROKER_USER:
        client.username_pw_set(MQTT_BROKER_USER, MQTT_BROKER_PASS)
    if MQTT_USE_TLS:
        client.tls_set()

    client.on_connect = on_connect
    client.on_disconnect = on_disconnect
    client.on_message = on_message
    state_mgr.mqtt_status.update({"mode": "external-broker", "broker": f"{host}:{port}", "connected": False})

    def _run():
        while True:
            try:
                client.connect(host, port, keepalive=60)
                client.loop_forever()
            except Exception as e:
                print(f"[MQTT] Reconnect ke {host}:{port} dalam 5 detik ({e})")
                state_mgr.mqtt_status["connected"] = False
                time.sleep(5)

    threading.Thread(target=_run, daemon=True).start()


def init_mqtt_engine(state_mgr: FleetStateManager):
    if MQTT_BROKER_HOST:
        start_external_mqtt_subscriber(state_mgr, MQTT_BROKER_HOST, MQTT_BROKER_PORT)
        return None
    broker = BuiltInMqttBroker(state_mgr, host="0.0.0.0", port=MQTT_BROKER_PORT)
    try:
        broker.start()
        return broker
    except OSError as e:
        print(f"[MQTT] Port {MQTT_BROKER_PORT} sudah dipakai broker lain ({e}). Fallback subscribe ke 127.0.0.1:{MQTT_BROKER_PORT}...")
        start_external_mqtt_subscriber(state_mgr, "127.0.0.1", MQTT_BROKER_PORT)
        return None


# =============================================================================
# 5. HTTP WEB SERVER & REST API
# =============================================================================
DB = CentralDatabase(DB_PATH)
FLEET = FleetStateManager(DB)


class CentralRequestHandler(BaseHTTPRequestHandler):
    protocol_version = "HTTP/1.1"

    def log_message(self, format, *args):
        # Hindari spam log untuk polling API rutin
        if args and "/api/fleet" in str(args[0]):
            return
        sys.stderr.write(f"[{datetime.now().strftime('%H:%M:%S')}] {self.address_string()} - {format % args}\n")

    def _send_json(self, data, status=200):
        body = json.dumps(data, ensure_ascii=False).encode("utf-8")
        self.send_response(status)
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Content-Length", str(len(body)))
        self.send_header("Cache-Control", "no-store")
        self.send_header("Access-Control-Allow-Origin", "*")
        self.end_headers()
        self.wfile.write(body)

    def _serve_static(self, rel_path):
        clean_path = os.path.normpath(rel_path.lstrip("/"))
        if clean_path in ("", "."):
            clean_path = "index.html"
        full_path = os.path.abspath(os.path.join(PUBLIC_DIR, clean_path))
        if not full_path.startswith(os.path.abspath(PUBLIC_DIR)) or not os.path.isfile(full_path):
            self.send_error(404, "File Not Found")
            return
        ctype, _ = mimetypes.guess_type(full_path)
        if not ctype:
            ctype = "application/octet-stream"
        with open(full_path, "rb") as f:
            content = f.read()
        self.send_response(200)
        self.send_header("Content-Type", ctype)
        self.send_header("Content-Length", str(len(content)))
        self.send_header("Cache-Control", "no-cache")
        self.end_headers()
        self.wfile.write(content)

    def do_OPTIONS(self):
        self.send_response(204)
        self.send_header("Access-Control-Allow-Origin", "*")
        self.send_header("Access-Control-Allow-Methods", "GET, POST, OPTIONS")
        self.send_header("Access-Control-Allow-Headers", "Content-Type")
        self.end_headers()

    def do_GET(self):
        parsed = urlparse(self.path)
        path = parsed.path
        qs = parse_qs(parsed.query)

        if path == "/api/health":
            self._send_json({
                "status": "ok",
                "serverTime": datetime.now().strftime("%Y-%m-%d %H:%M:%S"),
                "mqtt": FLEET.mqtt_status,
                "areasRegistered": len(AREA_META_BY_ID)
            })
            return

        if path == "/api/fleet":
            self._send_json(FLEET.get_fleet_snapshot())
            return

        if path == "/api/fleet/history":
            try:
                hours = int(qs.get("hours", ["24"])[0])
            except Exception:
                hours = 24
            hours = max(1, min(720, hours))
            area_id = qs.get("areaId", [None])[0]
            if area_id:
                area_id = area_id.strip() or None
            result = DB.get_history_series(area_id=area_id, hours=hours)
            # Jika data SQLite masih sedikit (< 4 titik) dan permintaan bukan per area, pakai rolling live buffer
            if not area_id and len(result["series"]) < 4:
                with FLEET.lock:
                    result["series"] = list(FLEET.recent_fleet_points)
            self._send_json(result)
            return

        if path in ("/api/export/stats", "/api/export/preview", "/api/export/csv"):
            scope = (qs.get("scope", ["ALL"])[0] or "ALL").strip()
            mode = (qs.get("mode", ["raw"])[0] or "raw").strip().lower()
            date_from = (qs.get("dateFrom", [""])[0] or "").strip()
            time_from = (qs.get("timeFrom", ["00:00"])[0] or "00:00").strip()
            date_to = (qs.get("dateTo", [""])[0] or "").strip()
            time_to = (qs.get("timeTo", ["23:59"])[0] or "23:59").strip()

            start_ts = f"{date_from} {time_from}:00" if date_from else None
            end_ts = f"{date_to} {time_to}:59" if date_to else None

            area_ids = None
            if scope in ("W3", "W5"):
                area_ids = [a["areaId"] for a in REGISTRY.get("areas", []) if a.get("cluster") == scope]
            elif scope != "ALL" and scope in AREA_META_BY_ID:
                area_ids = [scope]

            rows = DB.get_history_range(start_ts=start_ts, end_ts=end_ts, area_ids=area_ids)

            if mode == "fleet":
                headers = [
                    "Timestamp (WIB)", "Area Aktif", "Total PV (kW)",
                    "Total Beban (kW)", "Rata-rata SOC (%)", "Daya Baterai (kW)",
                    "Rata-rata GHI (W/m2)", "Energi PV (kWh)",
                    "Beban Hari Ini (kWh)", "Neraca Fleet (kWh)"
                ]
                buckets = {}
                for r in rows:
                    bkey = (r["ts"] or "")[:16]
                    if bkey not in buckets:
                        buckets[bkey] = {
                            "areas": set(), "pv": 0.0, "load": 0.0, "bat": 0.0,
                            "pv_kwh": 0.0, "load_kwh": 0.0, "socs": [], "irrads": []
                        }
                    b = buckets[bkey]
                    b["areas"].add(r["area_id"])
                    b["pv"] += float(r.get("pv_kw", 0) or 0)
                    b["load"] += float(r.get("load_kw", 0) or 0)
                    b["bat"] += float(r.get("bat_kw", 0) or 0)
                    b["pv_kwh"] += float(r.get("today_pv_kwh", 0) or 0)
                    b["load_kwh"] += float(r.get("today_load_kwh", 0) or 0)
                    if float(r.get("avg_soc", 0) or 0) > 0:
                        b["socs"].append(float(r["avg_soc"]))
                    if float(r.get("irradiance", 0) or 0) > 0:
                        b["irrads"].append(float(r["irradiance"]))
                table_rows = []
                for k in sorted(buckets.keys()):
                    b = buckets[k]
                    avg_s = round(sum(b["socs"]) / len(b["socs"]), 1) if b["socs"] else 0.0
                    avg_i = round(sum(b["irrads"]) / len(b["irrads"]), 0) if b["irrads"] else 0.0
                    table_rows.append([
                        k + ":00", len(b["areas"]), round(b["pv"], 2), round(b["load"], 2),
                        avg_s, round(b["bat"], 2), avg_i,
                        round(b["pv_kwh"], 1), round(b["load_kwh"], 1),
                        round(b["pv_kwh"] - b["load_kwh"], 1)
                    ])
            elif mode == "butir5":
                multi_area = (scope in ("ALL", "W3", "W5"))
                headers = [
                    "Waktu", "Timestamp_Unix",
                    "5a_Iradiasi_Wm2", "5b_PV_String_Volt", "5b_PV_String_Arus_Ampere",
                    "5c_Inverter_AC_Volt", "5c_Inverter_AC_Arus_Ampere", "5c_Inverter_Total_Daya_kW",
                    "5d_Baterai_Volt", "5d_Baterai_Arus_Ampere", "5e_Suhu_Baterai_Celsius",
                    "5f_Beban_LVMDP_Volt", "5f_Beban_LVMDP_Arus_Ampere", "5f_Beban_LVMDP_Daya_kW",
                    "5f_Beban_Kumulatif_Energi_kWh", "5g_SOC_Baterai_Persen",
                    "5h_Produksi_Energi_Harian_kWh", "5i_Performance_Ratio_Persen"
                ]
                if multi_area:
                    headers = headers + ["Area_ID", "Nama_Wilayah"]
                table_rows = []
                for r in rows:
                    ts_dot = (r["ts"] or "").replace(":", ".")
                    unix_ts = int(float(r.get("epoch", 0) or 0))
                    inv_kw_val = float(r.get("inv_kw", 0) or 0)
                    if inv_kw_val == 0.0 and float(r.get("pv_kw", 0) or 0) > 0:
                        inv_kw_val = float(r["pv_kw"])
                    cum_kwh_val = float(r.get("cum_load_kwh", 0) or 0)
                    if cum_kwh_val == 0.0:
                        cum_kwh_val = float(r.get("today_load_kwh", 0) or 0)
                    row_vals = [
                        ts_dot,
                        unix_ts,
                        round(float(r.get("irradiance", 0) or 0), 1),
                        round(float(r.get("pv_volt", 0) or 0), 1),
                        round(float(r.get("pv_curr", 0) or 0), 1),
                        round(float(r.get("inv_volt", 0) or 0), 1),
                        round(float(r.get("inv_curr", 0) or 0), 1),
                        round(inv_kw_val, 2),
                        round(float(r.get("bat_volt", 0) or 0), 1),
                        round(float(r.get("bat_curr", 0) or 0), 1),
                        round(float(r.get("bat_temp", 0) or 0), 1),
                        round(float(r.get("load_volt", 0) or 0), 1),
                        round(float(r.get("load_curr", 0) or 0), 1),
                        round(float(r.get("load_kw", 0) or 0), 2),
                        round(cum_kwh_val, 1),
                        round(float(r.get("avg_soc", 0) or 0), 1),
                        round(float(r.get("today_pv_kwh", 0) or 0), 1),
                        round(float(r.get("pr_pct", 0) or 0), 1)
                    ]
                    if multi_area:
                        meta = AREA_META_BY_ID.get(r["area_id"], {})
                        row_vals.extend([r["area_id"], meta.get("areaName", r["area_id"])])
                    table_rows.append(row_vals)
            else:
                headers = [
                    "Timestamp (WIB)", "Area ID", "Nama Wilayah", "Klaster", "Zona Waktu",
                    "Kapasitas (kWp)", "Daya PV (kW)", "Beban Warga (kW)", "SOC (%)",
                    "Daya Baterai (kW)", "Radiasi GHI (W/m2)", "Energi PV (kWh)",
                    "Beban Hari Ini (kWh)", "Neraca (kWh)"
                ]
                table_rows = []
                for r in rows:
                    meta = AREA_META_BY_ID.get(r["area_id"], {})
                    pv_kwh = float(r.get("today_pv_kwh", 0) or 0)
                    ld_kwh = float(r.get("today_load_kwh", 0) or 0)
                    table_rows.append([
                        r["ts"], r["area_id"], meta.get("areaName", r["area_id"]),
                        meta.get("cluster", "-"), meta.get("tzLabel", "-"),
                        meta.get("capacityKw", 0),
                        round(float(r.get("pv_kw", 0) or 0), 2),
                        round(float(r.get("load_kw", 0) or 0), 2),
                        round(float(r.get("avg_soc", 0) or 0), 1),
                        round(float(r.get("bat_kw", 0) or 0), 2),
                        round(float(r.get("irradiance", 0) or 0), 0),
                        round(pv_kwh, 1), round(ld_kwh, 1), round(pv_kwh - ld_kwh, 1)
                    ])

            if path == "/api/export/stats":
                self._send_json({
                    "count": len(table_rows),
                    "scope": scope,
                    "mode": mode,
                    "startTs": start_ts,
                    "endTs": end_ts,
                    "firstTs": table_rows[0][0] if table_rows else None,
                    "lastTs": table_rows[-1][0] if table_rows else None
                })
                return

            if path == "/api/export/preview":
                page = max(1, int(qs.get("page", ["1"])[0] or "1"))
                page_size = max(5, min(100, int(qs.get("pageSize", ["25"])[0] or "25")))
                # Tampilkan data terbaru di atas untuk pratinjau tabel
                rev_rows = list(reversed(table_rows))
                total = len(rev_rows)
                total_pages = max(1, (total + page_size - 1) // page_size)
                if page > total_pages:
                    page = total_pages
                start_idx = (page - 1) * page_size
                sliced = rev_rows[start_idx:start_idx + page_size]
                self._send_json({
                    "total": total,
                    "page": page,
                    "pageSize": page_size,
                    "totalPages": total_pages,
                    "columns": headers,
                    "rows": sliced
                })
                return

            buf = io.StringIO()
            writer = csv.writer(buf)
            writer.writerow(headers)
            for row in table_rows:
                writer.writerow(row)

            csv_bytes = ("\ufeff" + buf.getvalue()).encode("utf-8")
            tag_from = date_from if date_from else "ALL"
            tag_to = date_to if date_to else "NOW"
            if mode == "butir5":
                fname = f"telemetri_butir5_{scope.replace('-', '')}_{tag_from}_sd_{tag_to}_freq_1m.csv"
            else:
                fname = f"SSC_Central_RMS_{scope}_{mode}_{tag_from}_sd_{tag_to}.csv"
            self.send_response(200)
            self.send_header("Content-Type", "text/csv; charset=utf-8")
            self.send_header("Content-Disposition", f'attachment; filename="{fname}"')
            self.send_header("Content-Length", str(len(csv_bytes)))
            self.send_header("Cache-Control", "no-store")
            self.end_headers()
            self.wfile.write(csv_bytes)
            return

        if path.startswith("/api/area/"):
            area_id = path.split("/api/area/", 1)[1].strip("/")
            detail = FLEET.get_area_detail(area_id)
            if not detail:
                self._send_json({"error": "Area tidak ditemukan"}, status=404)
                return
            self._send_json(detail)
            return

        self._serve_static(path)

    def do_POST(self):
        parsed = urlparse(self.path)
        if parsed.path == "/api/ingest":
            try:
                length = int(self.headers.get("Content-Length", "0"))
                raw = self.rfile.read(length).decode("utf-8", errors="ignore")
                data = json.loads(raw)
                topic = data.get("topic", "")
                aid = FLEET.ingest(topic, data, source="http-post")
                if not aid:
                    self._send_json({"ok": False, "error": "areaId tidak dikenal"}, status=400)
                    return
                self._send_json({"ok": True, "areaId": aid})
            except Exception as e:
                self._send_json({"ok": False, "error": str(e)}, status=400)
            return

        self._send_json({"error": "Endpoint tidak ditemukan"}, status=404)


def _retention_worker():
    """Thread pembersihan otomatis data historis yang melewati batas retensi (default 30 hari)."""
    while True:
        try:
            res = DB.prune_old_history(HISTORY_RETENTION_DAYS, vacuum_if_deleted=True)
            if res["deletedTelemetry"] > 0 or res["deletedAlerts"] > 0:
                print(
                    f"[RETENTION] Dihapus {res['deletedTelemetry']} baris telemetri & "
                    f"{res['deletedAlerts']} alert (< {res['cutoffTs']}, retensi {res['retentionDays']} hari)."
                )
        except Exception as exc:
            print(f"[RETENTION] Error: {exc}")
        time.sleep(HISTORY_PRUNE_INTERVAL_SEC)


def main():
    print("=" * 72)
    print("  SSC PLTS HYBRID 3T — CENTRAL CLOUD RMS WEB SERVER (7 AREA / 1.1 MWp)")
    print("=" * 72)
    threading.Thread(target=_retention_worker, daemon=True).start()
    init_mqtt_engine(FLEET)
    server = ThreadingHTTPServer((HTTP_HOST, HTTP_PORT), CentralRequestHandler)
    print(f"[WEB] Dashboard Pusat aktif di: http://localhost:{HTTP_PORT}")
    print(f"[DB ] Database SQLite         : {DB_PATH}")
    print(f"[RET] Retensi Riwayat         : {HISTORY_RETENTION_DAYS} hari (auto-cleanup)")
    print(f"[REG] Jumlah Area Terdaftar   : {len(AREA_META_BY_ID)} Wilayah (Klaster W3 & W5)")
    print("-" * 72)
    try:
        server.serve_forever()
    except KeyboardInterrupt:
        print("\n[INFO] Menghentikan Central Cloud RMS Web Server...")
        server.server_close()


if __name__ == "__main__":
    main()
