# =====================================================================
# SCRIPT 1-KLIK SET IP JARINGAN LAN (SUBNET TUNGGAL 10.10.10.0/24)
# =====================================================================
# Topologi lapangan:
#   PC (dashboard)      -> 10.10.10.2   (script ini yang memasang)
#   PLC Schneider M241  -> 10.10.10.4   (default PLC, sudah pas)
#   PUSR USR-TCP232-304 -> 10.10.10.6   (converter RS485-to-Modbus TCP)
#
# Karena satu subnet (10.10.10.0/24), PC cukup MEMILIKI 1 IP statis.
# Tidak perlu dual-IP / IP sekunder lagi. Semua perangkat dihubungkan
# ke switch unmanaged DIEWU TXI181 yang sama.
#
# PENTING: Script ini MENETapkan IP statis 10.10.10.2 pada adapter
# Ethernet fisik. Jika PC Anda juga butuh akses internet/LAN kantor
# lain, matikan adapter tersebut atau kembalikan ke DHCP setelah
# konfigurasi lapangan selesai.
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

$targetIP   = '10.10.10.2'    # IP statis PC untuk subnet lapangan
$targetMask = '255.255.255.0'
$plcIP      = '10.10.10.4'    # target PLC
$gwIP       = '10.10.10.6'    # target PUSR converter

# Cek cepat: jika IP 10.10.10.2 sudah terpasang di salah satu adapter, langsung selesai (0.1 detik)!
$allIPs = (Get-NetIPAddress -AddressFamily IPv4 -ErrorAction SilentlyContinue).IPAddress
if ($allIPs -contains $targetIP) {
    Log "  [OK] IP statis $targetIP sudah terpasang aktif pada sistem." -ForegroundColor Green
    exit 0
}

# ---------------------------------------------------------------
# 1. Pilih adapter Ethernet fisik yang Up (hindari virtual/Wi-Fi)
# ---------------------------------------------------------------
$candidates = Get-NetAdapter | Where-Object {
    ($_.Status -eq 'Up' -or $_.Status -eq 'Connected') -and
    ($_.InterfaceDescription -notmatch 'Virtual|VMware|Tailscale|Npcap|Hyper-V|Bluetooth|Loopback|Wi-Fi|WiFi|Wireless|Adapter|WLAN') -and
    ($_.MediaType -eq '802.3' -or $_.Name -like '*Ethernet*' -or $_.Name -like '*LAN*')
} | Sort-Object -Property @{Expression={ if($_.Status -eq 'Up') {0} else {1} } }, Name

$ad = $candidates | Select-Object -First 1

if (-not $ad) {
    $ad = Get-NetAdapter | Where-Object {
        ($_.Status -eq 'Up' -or $_.Status -eq 'Connected') -and
        ($_.InterfaceDescription -notmatch 'Virtual|VMware|Tailscale|Npcap|Hyper-V|Bluetooth|Loopback|Wi-Fi|WiFi|Wireless|Adapter|WLAN')
    } | Select-Object -First 1
}

if (-not $ad) {
    Log "  [INFO] Tidak ditemukan adapter Ethernet fisik yang tercolok. Melanjutkan start server..." -ForegroundColor Yellow
    exit 0
}

$adapterName = $ad.Name
$adapterDesc = $ad.InterfaceDescription
Log "  -> Adapter terpilih : '$adapterName' ($adapterDesc)" -ForegroundColor Cyan

# ---------------------------------------------------------------
# 2. Tetapkan IP statis 10.10.10.2 (matikan DHCP untuk IPv4)
# ---------------------------------------------------------------
$existing = (Get-NetIPAddress -InterfaceAlias $adapterName -AddressFamily IPv4 -ErrorAction SilentlyContinue).IPAddress
$hasIP = $existing -contains $targetIP

if (-not $hasIP) {
    if (-not $Silent) {
        Log "  -> Mengonfigurasi IP statis $targetIP pada '$adapterName'..." -ForegroundColor Cyan
    }
    netsh interface ip set address name="$adapterName" static $targetIP $targetMask | Out-Null
    Start-Sleep -Milliseconds 500
}

# ---------------------------------------------------------------
# 3. Verifikasi IP terpasang
# ---------------------------------------------------------------
$verify = (Get-NetIPAddress -InterfaceAlias $adapterName -AddressFamily IPv4 -ErrorAction SilentlyContinue).IPAddress
if ($verify -contains $targetIP) {
    Log "  [OK] IP statis $targetIP BERHASIL dipasang pada '$adapterName'." -ForegroundColor Green
} else {
    Log "  [GAGAL] IP $targetIP belum terpasang. Pastikan script dijalankan sebagai Administrator." -ForegroundColor Red
    Log "          Manual: netsh interface ip set address name=`"$adapterName`" static $targetIP $targetMask" -ForegroundColor Yellow
    exit 2
}

# ---------------------------------------------------------------
# 4. Ping target: PLC 10.10.10.4 & Converter 10.10.10.6 (Hanya jika bukan mode Silent)
# ---------------------------------------------------------------
if ($Silent) {
    exit 0
}

function TestReach($ip) {
    $null = ping -n 1 -w 400 $ip | Out-Null
    if ($LASTEXITCODE -eq 0) { return "HITUNG" } else { return "TIDAK-MENCAPAI" }
}

$plcReach = TestReach $plcIP
$gwReach  = TestReach $gwIP

Log "" -ForegroundColor Cyan
Log "  VERIFIKASI PING KE PERANGKAT FISIK:" -ForegroundColor Cyan
Log ("    -> PLC 10.10.10.4      : " + $plcReach) -ForegroundColor $(if($plcReach -eq 'HITUNG'){'Green'}else{'Red'})
Log ("    -> Converter 10.10.10.6: " + $gwReach) -ForegroundColor $(if($gwReach -eq 'HITUNG'){'Green'}else{'Red'})

if (($plcReach -eq 'HITUNG') -and ($gwReach -eq 'HITUNG')) {
    Log "" -ForegroundColor Green
    Log "  [BERHASIL] Subnet tunggal 10.10.10.0 terpasang. Dashboard dapat membaca PLC & Inverter." -ForegroundColor Green
} else {
    Log "" -ForegroundColor Yellow
    Log "  [PERINGATAN] IP sudah terpasang, tapi ada perangkat yang tidak merespons ping." -ForegroundColor Yellow
    Log "               Kemungkinan: (a) kabel LAN belum colok, (b) switch belum power," -ForegroundColor Yellow
    Log "               (c) IP PLC/Converter belum sesuai, atau (d) perangkat mati." -ForegroundColor Yellow
    Log "               Tetap bisa lanjut: dashboard auto-reconnect begitu perangkat aktif." -ForegroundColor Yellow
}
