param(
    [switch]$IncludeBackend,
    [switch]$SkipGitCheck
)

$ErrorActionPreference = "Stop"

$GitExe       = "C:\Program Files\Git\cmd\git.exe"
$RepoRoot     = "c:\Raihan\Project\SSC Panel Surya\01_RMS"
$AppRoot      = "c:\Raihan\Project\SSC Panel Surya\01_RMS\05_Central_Cloud_RMS"
$DistPub      = Join-Path $AppRoot "dist_web\public"
$BackendFile  = Join-Path $AppRoot "central_server.py"
$SshKey       = "C:\Users\TMO Engineering\.ssh\id_ed25519_ssc_vps"
$VpsHost      = "root@202.10.36.201"
$RemoteRoot   = "/opt/ssc-central-rms"
$RemotePub    = "$RemoteRoot/public"
$RemoteBakDir = "$RemoteRoot/backups"

function Invoke-RetryCommand {
    param([scriptblock]$Action, [string]$Label, [int]$MaxAttempts = 3)
    for ($i = 1; $i -le $MaxAttempts; $i++) {
        try {
            & $Action
            if ($LASTEXITCODE -eq 0) { return }
            Write-Warning "[$Label] Attempt $i/$MaxAttempts exited with $LASTEXITCODE"
        } catch {
            Write-Warning "[$Label] Attempt $i/$MaxAttempts failed: $_"
        }
        if ($i -lt $MaxAttempts) { Start-Sleep -Seconds 5 }
    }
    throw "[$Label] Failed after $MaxAttempts attempts."
}

Write-Host "=== [1/6] Git Awareness Check ===" -ForegroundColor Cyan
if (-not $SkipGitCheck) {
    $branch = (& $GitExe -C $RepoRoot rev-parse --abbrev-ref HEAD).Trim()
    $dirty  = (& $GitExe -C $RepoRoot status --porcelain)
    Write-Host "Branch aktif : $branch"
    if ($branch -ne "main") {
        Write-Warning "Anda sedang di branch '$branch' (bukan 'main'). Pastikan ini disengaja sebelum deploy ke PRODUCTION."
    }
    if ($dirty) {
        Write-Warning "Ada perubahan yang belum di-commit di repo."
    }
}

Write-Host "=== [2/6] Build Protected Web Bundle ===" -ForegroundColor Cyan
Push-Location $AppRoot
try {
    node build_protected_web.mjs
    if ($LASTEXITCODE -ne 0) { throw "build_protected_web.mjs failed" }
} finally {
    Pop-Location
}

Write-Host "=== [3/6] Build & Syntax Sanity Checks ===" -ForegroundColor Cyan
$required = @(
    "index.html",
    "app.js",
    "styles.css",
    "assets\logo-ssc.png",
    "assets\logo-tmo.png"
)
foreach ($rel in $required) {
    $fp = Join-Path $DistPub $rel
    if (-not (Test-Path $fp) -or (Get-Item $fp).Length -le 0) {
        throw "Sanity check failed: missing or empty $fp"
    }
    Write-Host "  OK: $rel ($((Get-Item $fp).Length) bytes)"
}
node --check (Join-Path $DistPub "app.js")
if ($LASTEXITCODE -ne 0) { throw "JS syntax check failed on dist_web/public/app.js" }
Write-Host "  OK: node --check app.js"
if ($IncludeBackend) {
    python -m py_compile $BackendFile
    if ($LASTEXITCODE -ne 0) { throw "Python syntax check failed on central_server.py" }
    Write-Host "  OK: py_compile central_server.py"
}

Write-Host "=== [4/6] Snapshot Backup Production on VPS ===" -ForegroundColor Cyan
$stamp = Get-Date -Format "yyyyMMdd_HHmmss"
$bakName = "public_$stamp"
$bakCmd = "mkdir -p $RemoteBakDir && cp -a $RemotePub $RemoteBakDir/$bakName"
if ($IncludeBackend) {
    $bakCmd += " && cp -a $RemoteRoot/central_server.py $RemoteBakDir/central_server_$stamp.py"
}
$bakCmd += " && ls -ld $RemoteBakDir/$bakName"
Invoke-RetryCommand -Label "VPS Backup" -Action {
    ssh -4 -i $SshKey -o ConnectTimeout=20 -o StrictHostKeyChecking=no $VpsHost $bakCmd
}

Write-Host "=== [5/6] Upload Bundle to VPS ===" -ForegroundColor Cyan
Push-Location $DistPub
try {
    Invoke-RetryCommand -Label "VPS Upload Web" -Action {
        scp -4 -r -i $SshKey -o ConnectTimeout=20 -o StrictHostKeyChecking=no index.html app.js styles.css assets "${VpsHost}:${RemotePub}/"
    }
} finally {
    Pop-Location
}
if ($IncludeBackend) {
    Invoke-RetryCommand -Label "VPS Upload Backend" -Action {
        scp -4 -i $SshKey -o ConnectTimeout=20 -o StrictHostKeyChecking=no $BackendFile "${VpsHost}:${RemoteRoot}/central_server.py"
    }
    Invoke-RetryCommand -Label "VPS Restart Service" -Action {
        ssh -4 -i $SshKey -o ConnectTimeout=20 -o StrictHostKeyChecking=no $VpsHost "systemctl restart ssc-central-rms && sleep 2 && systemctl is-active ssc-central-rms"
    }
}

Write-Host "=== [6/6] Production Smoke Test ===" -ForegroundColor Cyan
Start-Sleep -Seconds 2
$webResp = Invoke-WebRequest -UseBasicParsing -Uri "https://arcaenergi.id" -TimeoutSec 15
$apiResp = Invoke-WebRequest -UseBasicParsing -Uri "https://arcaenergi.id/api/fleet" -TimeoutSec 15
$histResp = Invoke-WebRequest -UseBasicParsing -Uri "https://arcaenergi.id/api/fleet/history?hours=168" -TimeoutSec 15
Write-Host "  WEB  https://arcaenergi.id                      => HTTP $($webResp.StatusCode)"
Write-Host "  API  https://arcaenergi.id/api/fleet            => HTTP $($apiResp.StatusCode)"
Write-Host "  HIST https://arcaenergi.id/api/fleet/history    => HTTP $($histResp.StatusCode)"
if ($webResp.StatusCode -ne 200 -or $apiResp.StatusCode -ne 200 -or $histResp.StatusCode -ne 200) {
    throw "Smoke test returned non-200 status!"
}

Write-Host ""
Write-Host "DEPLOY SUKSES!" -ForegroundColor Green
Write-Host "Backup tersimpan sebagai : $bakName"
if ($IncludeBackend) { Write-Host "Backup backend           : central_server_$stamp.py" }
Write-Host "Perintah Rollback cepat  :"
$rbExtra = if ($IncludeBackend) { " -BackendBackup central_server_$stamp.py" } else { "" }
Write-Host "  powershell -ExecutionPolicy Bypass -File `"$AppRoot\devops\3_ROLLBACK_PRODUCTION.ps1`" -BackupName $bakName$rbExtra" -ForegroundColor Yellow
