# =====================================================================
# DIAGNOSTIK HARDWARE & MODBUS - SSC PLTS DASHBOARD
# Uji port serial USB, handshake Modbus ke PUSR Converter (10.10.10.6:502),
# PLC Schneider M241 (10.10.10.4:502), dan konektivitas Cloud VPS.
# =====================================================================
param(
    [switch]$Silent = $false
)

function Log($msg, [ConsoleColor]$ForegroundColor = [ConsoleColor]::White) {
    if (-not $Silent) { Write-Host $msg -ForegroundColor $ForegroundColor }
}

$PLC_IP = '10.10.10.4'
$PLC_PORT = 502
$GW_IP  = '10.10.10.6'
$GW_PORT = 502

Log "" -ForegroundColor Cyan
Log "=================================================================" -ForegroundColor Cyan
Log " DIAGNOSTIK HARDWARE & MODBUS - SSC PLTS DASHBOARD" -ForegroundColor Cyan
Log "=================================================================" -ForegroundColor Cyan

# 1. Port Serial USB yang terdeteksi
Log "" -ForegroundColor Yellow
Log "[1/4] PORT SERIAL USB TERDETEKSI:" -ForegroundColor Yellow
$ports = @()
try {
    $ports = [System.IO.Ports.SerialPort]::GetPortNames()
    if (-not $ports) {
        $ports = (Get-CimInstance Win32_PnPEntity -ErrorAction SilentlyContinue | Where-Object { $_.Name -match 'USB Serial|CH340|CP210|Prolific|FTDI' } | ForEach-Object { $_.Name })
    }
} catch {}
$pyrOK = $false
if ($ports) {
    $ports | ForEach-Object { Log ("  " + $_) -ForegroundColor Green }
    if ($ports -contains "COM3") {
        try {
            $tele = Invoke-RestMethod -Uri "http://localhost:8080/api/telemetry" -TimeoutSec 1 -ErrorAction SilentlyContinue
            if ($tele -and $tele.pyrano -and $tele.pyrano.connected) {
                $pyrOK = $true
                Log "  [OK] Pyranometer WP-2S TERHUBUNG AKTIF di COM3 (Slave ID 1)" -ForegroundColor Green
                Log ("       Data Live: Radiasi " + $tele.pyrano.irradiance + " W/m2 | Suhu " + $tele.pyrano.temp + " C | Kelembaban " + $tele.pyrano.humidity + " %RH") -ForegroundColor Cyan
            } else {
                Log "  [INFO] Dongle USB COM3 terpasang. Menunggu polling data Pyranometer..." -ForegroundColor Yellow
            }
        } catch {
            Log "  [INFO] Dongle USB COM3 terpasang (Baud 9600 8N1, Slave ID 1)." -ForegroundColor Cyan
        }
    }
} else {
    Log "  (Tidak ada port USB-Serial / dongle RS-485 terdeteksi)" -ForegroundColor Gray
}

# 2. Probe Modbus TCP PUSR Converter
Log "" -ForegroundColor Yellow
Log ("[2/4] PROBE PUSR CONVERTER  ${GW_IP}:${GW_PORT} :") -ForegroundColor Yellow
$gwOK = $false
try {
    $client = New-Object System.Net.Sockets.TcpClient
    $sw = [System.Diagnostics.Stopwatch]::StartNew()
    $ok = $client.ConnectAsync($GW_IP, $GW_PORT).Wait(1000)
    $sw.Stop()
    $client.Close()
    if ($ok) {
        $gwOK = $true
        Log ("  PORT BUKA (" + $sw.ElapsedMilliseconds + " ms) - Converter merespons") -ForegroundColor Green
    } else {
        Log "  TIMEOUT - Converter tidak merespons (Periksa kabel LAN / power)" -ForegroundColor Red
    }
} catch {
    Log ("  GAGAL: " + $_.Exception.Message) -ForegroundColor Red
}

# 3. Probe Modbus TCP PLC Schneider M241
Log "" -ForegroundColor Yellow
Log ("[3/4] PROBE PLC M241  ${PLC_IP}:${PLC_PORT} :") -ForegroundColor Yellow
$plcOK = $false
try {
    $client = New-Object System.Net.Sockets.TcpClient
    $sw = [System.Diagnostics.Stopwatch]::StartNew()
    $ok = $client.ConnectAsync($PLC_IP, $PLC_PORT).Wait(1000)
    $sw.Stop()
    $client.Close()
    if ($ok) {
        $plcOK = $true
        Log ("  PORT BUKA (" + $sw.ElapsedMilliseconds + " ms) - PLC merespons") -ForegroundColor Green
    } else {
        Log "  TIMEOUT - PLC tidak merespons (Periksa IP PLC 10.10.10.4)" -ForegroundColor Red
    }
} catch {
    Log ("  GAGAL: " + $_.Exception.Message) -ForegroundColor Red
}

# 4. Cloud VPS (Timeout 1 Detik agar tidak menggantung jika offline)
Log "" -ForegroundColor Yellow
Log "[4/4] KONEKTIVITAS CLOUD VPS (opsional):" -ForegroundColor Yellow
try {
    $async = [System.Net.Dns]::BeginGetHostEntry('vps.smartsolar.id', $null, $null)
    if ($async.AsyncWaitHandle.WaitOne(1000)) {
        $dns = [System.Net.Dns]::EndGetHostEntry($async)
        $ip  = $dns.AddressList | Where-Object { $_.AddressFamily -eq 'InterNetwork' } | Select-Object -First 1
        if ($ip) {
            Log ("  DNS ter-resolve ke " + $ip.IPAddressToString + " (Internet aktif)") -ForegroundColor Green
        }
    } else {
        Log "  Internet/Cloud offline (SCADA lokal tetap berjalan mandiri 100%)" -ForegroundColor Yellow
    }
} catch {
    Log "  Internet/Cloud offline (SCADA lokal tetap berjalan mandiri 100%)" -ForegroundColor Yellow
}

Log "" -ForegroundColor Cyan
Log "=================================================================" -ForegroundColor Cyan
Log " KESIMPULAN DIAGNOSTIK:" -ForegroundColor Cyan
if ($gwOK -and $plcOK) {
    Log "  [STATUS OK] Semua perangkat fisik (Converter & PLC) siap digunakan!" -ForegroundColor Green
} elseif ($gwOK) {
    Log "  [INFO] Converter OK, PLC belum terhubung. Operasi inverter tetap aktif." -ForegroundColor Yellow
} elseif ($plcOK) {
    Log "  [INFO] PLC OK, Converter belum terhubung. Periksa adaptor Converter." -ForegroundColor Yellow
} else {
    Log "  [PERHATIAN] Belum ada perangkat LAN terhubung. Hubungkan ke Switch LAN." -ForegroundColor Red
}
Log "=================================================================" -ForegroundColor Cyan
