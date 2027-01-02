#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
Local Staging Server untuk Central Cloud RMS (Control Center RMS).
- Menyajikan file UI lokal (../public/) tanpa cache browser agar edit UI langsung terlihat.
- Jika snapshot DB lokal (../data/central_rms_staging.db) tersedia, endpoint
  GET /api/fleet/history dan GET /api/export/csv dijalankan langsung memakai kode
  backend lokal (../central_server.py) agar fitur retensi & bucketed chart bisa diuji.
- GET /api/* lainnya (termasuk /api/fleet dan /api/area/*) diproxy READ-ONLY ke
  Production (https://arcaenergi.id/api/*).
- Memblokir seluruh POST/PUT/DELETE/PATCH ke /api/* (HTTP 403) demi keamanan production.
"""

import csv
import io
import json
import mimetypes
import os
import sys
import urllib.error
import urllib.request
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from urllib.parse import parse_qs, urlparse

BASE_DIR = os.path.dirname(os.path.abspath(__file__))
APP_ROOT = os.path.normpath(os.path.join(BASE_DIR, ".."))
PUBLIC_DIR = os.path.join(APP_ROOT, "public")
STAGING_DB = os.path.join(APP_ROOT, "data", "central_rms_staging.db")

HOST = os.environ.get("STAGING_HOST", "127.0.0.1")
PORT = int(os.environ.get("STAGING_PORT", "8090"))
UPSTREAM = os.environ.get("STAGING_UPSTREAM", "https://arcaenergi.id").rstrip("/")

LOCAL_CS = None
if os.path.isfile(STAGING_DB):
    os.environ["CENTRAL_DB_PATH"] = STAGING_DB
    sys.path.insert(0, APP_ROOT)
    try:
        import central_server as _cs
        LOCAL_CS = _cs
    except Exception as exc:
        print(f"[STAGING] Gagal memuat backend lokal ({exc}), fallback proxy penuh.")


class StagingHandler(BaseHTTPRequestHandler):
    protocol_version = "HTTP/1.1"

    def log_message(self, fmt, *args):
        sys.stdout.write(f"[STAGING] {self.address_string()} - {fmt % args}\n")
        sys.stdout.flush()

    def _send_bytes(self, status, body, content_type="text/plain; charset=utf-8", extra_headers=None):
        self.send_response(status)
        self.send_header("Content-Type", content_type)
        self.send_header("Content-Length", str(len(body)))
        self.send_header("Cache-Control", "no-store, no-cache, must-revalidate, max-age=0")
        self.send_header("Pragma", "no-cache")
        self.send_header("X-Env", "STAGING-LOCAL")
        if extra_headers:
            for k, v in extra_headers.items():
                self.send_header(k, v)
        self.end_headers()
        if self.command != "HEAD":
            self.wfile.write(body)

    def _send_json(self, status, obj):
        raw = json.dumps(obj, ensure_ascii=False).encode("utf-8")
        self._send_bytes(status, raw, "application/json; charset=utf-8")

    def _block_write(self):
        self._send_json(403, {
            "error": "Staging is read-only; write/control blocked for production safety",
            "method": self.command,
            "path": self.path,
        })

    def _handle_local_history(self, qs):
        try:
            hours = int(qs.get("hours", ["24"])[0])
        except Exception:
            hours = 24
        hours = max(1, min(720, hours))
        area_id = qs.get("areaId", [None])[0]
        if area_id:
            area_id = area_id.strip() or None
        result = LOCAL_CS.DB.get_history_series(area_id=area_id, hours=hours)
        self._send_json(200, result)

    def _handle_local_export_csv(self, qs):
        scope = (qs.get("scope", ["ALL"])[0] or "ALL").strip()
        date_from = (qs.get("dateFrom", [""])[0] or "").strip()
        time_from = (qs.get("timeFrom", ["00:00"])[0] or "00:00").strip()
        date_to = (qs.get("dateTo", [""])[0] or "").strip()
        time_to = (qs.get("timeTo", ["23:59"])[0] or "23:59").strip()
        start_ts = f"{date_from} {time_from}:00" if date_from else None
        end_ts = f"{date_to} {time_to}:59" if date_to else None

        area_ids = None
        if scope in ("W3", "W5"):
            area_ids = [a["areaId"] for a in LOCAL_CS.REGISTRY.get("areas", []) if a.get("cluster") == scope]
        elif scope != "ALL" and scope in LOCAL_CS.AREA_META_BY_ID:
            area_ids = [scope]

        rows = LOCAL_CS.DB.get_history_range(start_ts=start_ts, end_ts=end_ts, area_ids=area_ids)
        headers = [
            "Timestamp", "Area ID", "Daya PV (kW)", "Daya Beban (kW)",
            "SOC Rata-rata (%)", "Daya Baterai (kW)", "Radiasi GHI (W/m2)",
            "Energi PV Hari Ini (kWh)", "Beban Hari Ini (kWh)"
        ]
        buf = io.StringIO()
        writer = csv.writer(buf)
        writer.writerow(headers)
        for r in rows:
            writer.writerow([
                r.get("ts", ""), r.get("area_id", ""),
                r.get("pv_kw", 0), r.get("load_kw", 0),
                r.get("avg_soc", 0), r.get("bat_kw", 0),
                r.get("irradiance", 0),
                r.get("today_pv_kwh", 0), r.get("today_load_kwh", 0),
            ])
        csv_bytes = ("\ufeff" + buf.getvalue()).encode("utf-8")
        fname = f"STAGING_{scope}_{date_from or 'ALL'}_sd_{date_to or 'NOW'}.csv"
        self._send_bytes(
            200,
            csv_bytes,
            "text/csv; charset=utf-8",
            extra_headers={"Content-Disposition": f'attachment; filename="{fname}"'},
        )

    def _proxy_api_get(self):
        target_url = f"{UPSTREAM}{self.path}"
        req = urllib.request.Request(
            target_url,
            method="GET",
            headers={
                "User-Agent": "SSC-Central-RMS-Staging/1.0",
                "Accept": self.headers.get("Accept", "application/json"),
            },
        )
        try:
            with urllib.request.urlopen(req, timeout=12) as resp:
                data = resp.read()
                ctype = resp.headers.get("Content-Type", "application/json; charset=utf-8")
                self._send_bytes(resp.status, data, ctype)
        except urllib.error.HTTPError as e:
            data = e.read()
            ctype = e.headers.get("Content-Type", "application/json; charset=utf-8") if e.headers else "application/json"
            self._send_bytes(e.code, data, ctype)
        except Exception as exc:
            self._send_json(502, {"error": "Upstream proxy error", "detail": str(exc)})

    def _serve_static(self, rel_path):
        clean_rel = rel_path.lstrip("/")
        if not clean_rel:
            clean_rel = "index.html"
        full_path = os.path.normpath(os.path.join(PUBLIC_DIR, clean_rel))

        if not full_path.startswith(PUBLIC_DIR) or not os.path.isfile(full_path):
            self._send_bytes(404, b"Not Found", "text/plain; charset=utf-8")
            return

        ctype, _ = mimetypes.guess_type(full_path)
        if not ctype:
            ctype = "application/octet-stream"
        if ctype.startswith(("text/", "application/javascript")):
            ctype = f"{ctype}; charset=utf-8"

        with open(full_path, "rb") as f:
            data = f.read()
        self._send_bytes(200, data, ctype)

    def do_GET(self):
        parsed = urlparse(self.path)
        if parsed.path == "/api/fleet/history" and LOCAL_CS is not None:
            self._handle_local_history(parse_qs(parsed.query))
            return
        if parsed.path == "/api/export/csv" and LOCAL_CS is not None:
            qs = parse_qs(parsed.query)
            if (qs.get("mode", ["raw"])[0] or "raw").strip().lower() == "raw":
                self._handle_local_export_csv(qs)
                return
            self._proxy_api_get()
            return
        if parsed.path.startswith("/api/"):
            self._proxy_api_get()
        else:
            self._serve_static(parsed.path)

    def do_HEAD(self):
        parsed = urlparse(self.path)
        if parsed.path.startswith("/api/"):
            self._block_write()
        else:
            self._serve_static(parsed.path)

    def do_POST(self):
        self._block_write()

    def do_PUT(self):
        self._block_write()

    def do_DELETE(self):
        self._block_write()

    def do_PATCH(self):
        self._block_write()


def main():
    if not os.path.isdir(PUBLIC_DIR):
        raise SystemExit(f"PUBLIC_DIR tidak ditemukan: {PUBLIC_DIR}")
    db_mode = f"LOCAL SNAPSHOT ({os.path.basename(STAGING_DB)})" if LOCAL_CS else "UPSTREAM PROXY"
    print("============================================================")
    print("  CENTRAL CLOUD RMS — LOCAL STAGING SERVER (READ-ONLY API)")
    print(f"  URL        : http://{HOST}:{PORT}")
    print(f"  UI Dir     : {PUBLIC_DIR}")
    print(f"  History DB : {db_mode}")
    print(f"  Upstream   : {UPSTREAM}/api/* (GET only, writes -> 403)")
    print("============================================================")
    httpd = ThreadingHTTPServer((HOST, PORT), StagingHandler)
    try:
        httpd.serve_forever()
    except KeyboardInterrupt:
        print("\n[STAGING] Stopped.")
    finally:
        httpd.server_close()


if __name__ == "__main__":
    main()
