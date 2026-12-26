# =====================================================================
# DIAGNOSTIK JARINGAN - SSC PLTS DASHBOARD (SUBNET 10.10.10.0/24)
# Cek adapter, IP statis PC, ping ke PLC & Converter,
# serta probe Modbus TCP port 502 di kedua target.
#   PC (dashboard)      : 10.10.10.2
#   PLC Schneider M241  : 10.10.10.4
#   PUSR Converter      : 10.10.10.6
# =====================================================================
param(
    [switch]$Silent = $false
)

function Log {
    [CmdletBinding()]
    param(
        [Parameter(Position=0)][string]$msg,
        [ConsoleColor]$ForegroundColor = [ConsoleColor]::White
    )
    if (-not $Silent) {
        Write-Host $msg -ForegroundColor $ForegroundColor
    }
}

$pcIP  = '10.10.10.2'
$plcIP = '10.10.10.4'
$gwIP  = '10.10.10.6'

Log "" -ForegroundColor Cyan
Log "=================================================================" -ForegroundColor Cyan
Log " DIAGNOSTIK JARINGAN SSC PLTS DASHBOARD (10.10.10.0/24)" -ForegroundColor Cyan
Log "=================================================================" -ForegroundColor Cyan

# 1. Adapter
Log "" -ForegroundColor Yellow
Log "[1/4] ADAPTER JARINGAN:" -ForegroundColor Yellow
$adapters = Get-NetAdapter | Where-Object {
    ($_.Status -in @('Up','Connected','Disconnected')) -and
    ($_.InterfaceDescription -notmatch 'Virtual|VMware|Tailscale|Npcap|Hyper-V|Bluetooth|Loopback')
}
foreach ($a in $adapters) {
    if ($a.Status -in @('Up','Connected')) { $c='Green' } else { $c='Red' }
    Log ("  " + $a.Name + "  |  Status: " + $a.Status + "  |  " + $a.InterfaceDescription) -ForegroundColor $c
}

# 2. IPv4
Log "" -ForegroundColor Yellow
Log ("[2/4] IPv4 YANG TERPASANG (target PC = " + $pcIP + "):") -ForegroundColor Yellow
$ipv4 = Get-NetIPAddress -AddressFamily IPv4 -ErrorAction SilentlyContinue | Where-Object {
    ($_.IPAddress -ne '127.0.0.1') -and ($_.IPAddress -notlike '169.254.*')
}
foreach ($ip in $ipv4) {
    $mark = ''
    if ($ip.IPAddress -eq $pcIP) { $mark = '  <-- IP PC (benar)' }
    if ($mark) { $col='Green' } else { $col='White' }
    Log ("  " + $ip.InterfaceAlias + "  " + $ip.IPAddress + $mark) -ForegroundColor $col
}

$pcIPs = Get-NetIPAddress -IPAddress $pcIP -ErrorAction SilentlyContinue
if ($pcIPs) {
    $pcAdapter = $pcIPs | Select-Object -First 1 | ForEach-Object { $_.InterfaceAlias }
    Log ("  [OK] IP statis PC " + $pcIP + " terpasang di adapter: " + $pcAdapter) -ForegroundColor Green
} else {
    Log ("  [INFO] IP PC " + $pcIP + " BELUM terpasang. Jalankan 1_KLIK_MULAI_DASHBOARD.bat (sebagai Administrator).") -ForegroundColor Red
}

# 3. Ping
Log "" -ForegroundColor Yellow
Log "[3/4] PING KE PERANGKAT:" -ForegroundColor Yellow
function PingTarget($ip, $label) {
    $null = ping -n 1 -w 600 $ip | Out-Null
    if ($LASTEXITCODE -eq 0) {
        Log ("  " + $label + "  :  HITUNG") -ForegroundColor Green
        return $true
    } else {
        Log ("  " + $label + "  :  TIDAK-MENCAPAI") -ForegroundColor Red
        return $false
    }
}
$plcPing = PingTarget $plcIP "PLC Schneider M241 ($plcIP)"
$gwPing  = PingTarget $gwIP  "PUSR Converter    ($gwIP)"

# 4. Probe port 502
Log "" -ForegroundColor Yellow
Log "[4/4] PROBE MODBUS TCP PORT 502:" -ForegroundColor Yellow
function TestPort($ip, $port, $label) {
    try {
        $client = New-Object System.Net.Sockets.TcpClient
        $sw = [System.Diagnostics.Stopwatch]::StartNew()
        $result = $client.ConnectAsync($ip, $port).Wait(800)
        $sw.Stop()
        $client.Close()
        if ($result) {
            Log ("  " + $label + "  :  PORT BUKA (" + $sw.ElapsedMilliseconds + " ms)") -ForegroundColor Green
            return $true
        } else {
            Log ("  " + $label + "  :  TIMEOUT") -ForegroundColor Red
            return $false
        }
    } catch {
        Log ("  " + $label + "  :  GAGAL (" + $_.Exception.Message + ")") -ForegroundColor Red
        return $false
    }
}
$plcPort = TestPort $plcIP 502 "PLC     $plcIP:502"
$gwPort  = TestPort $gwIP  502 "Converter $gwIP:502"

# Ringkasan
Log "" -ForegroundColor Cyan
Log "=================================================================" -ForegroundColor Cyan
Log " RINGKASAN DIAGNOSTIK" -ForegroundColor Cyan
Log "=================================================================" -ForegroundColor Cyan
$ipOK = [bool]$pcIPs
Log ("  IP PC 10.10.10.2  : " + $(if($ipOK){'TERPASANG'}else{'BELUM'})) -ForegroundColor $(if($ipOK){'Green'}else{'Red'})
Log ("  Ping PLC  10.10.10.4 : " + $(if($plcPing) {'HITUNG'} else {'TIDAK'})) -ForegroundColor $(if($plcPing) {'Green'} else {'Red'})
Log ("  Ping GW   10.10.10.6 : " + $(if($gwPing)  {'HITUNG'} else {'TIDAK'})) -ForegroundColor $(if($gwPing)  {'Green'} else {'Red'})
Log ("  Modbus PLC  10.10.10.4:502 : " + $(if($plcPort) {'BUKA'} else {'TUTUP/GAGAL'})) -ForegroundColor $(if($plcPort) {'Green'} else {'Red'})
Log ("  Modbus GW   10.10.10.6:502 : " + $(if($gwPort)  {'BUKA'} else {'TUTUP/GAGAL'})) -ForegroundColor $(if($gwPort)  {'Green'} else {'Red'})
Log "" -ForegroundColor Cyan

if ($plcPort -and $gwPort) {
    Log "  [SEMUA BAIK] Subnet 10.10.10.0 terhubung ke PLC & Converter." -ForegroundColor Green
    Log "               Dashboard SCADA akan membaca data real dari kedua perangkat." -ForegroundColor Green
} else {
    Log "  [MASIH ADA MASALAH] Salah satu jalur belum bisa dihubungi." -ForegroundColor Yellow
    Log "" -ForegroundColor Yellow
    Log "  CHECKLIST TROUBLESHOOTING (switch unmanaged, subnet 10.10.10.0/24):" -ForegroundColor Yellow
    Log "   1. Kabel LAN PC ke port 1 switch DIEWU TXI181." -ForegroundColor White
    Log "   2. Kabel LAN PLC ke port 2 switch yang sama." -ForegroundColor White
    Log "   3. Kabel LAN PUSR Converter ke port 3 switch yang sama." -ForegroundColor White
    Log "   4. IP PLC = 10.10.10.4 | IP PUSR Converter = 10.10.10.6 (mask 255.255.255.0)." -ForegroundColor White
    Log "      -> Cara set IP PUSR USR-TCP232-304: lihat PANDUAN_SETUP_IP_CONVERTER.txt" -ForegroundColor White
    Log "   5. Jalankan 1_KLIK_MULAI_DASHBOARD.bat sebagai ADMINISTRATOR (pasang IP PC 10.10.10.2)." -ForegroundColor White
    Log "   6. Semua perangkat satu subnet -> cukup 1 IP di PC, tanpa dual-IP." -ForegroundColor White
}
Log "=================================================================" -ForegroundColor Cyan
