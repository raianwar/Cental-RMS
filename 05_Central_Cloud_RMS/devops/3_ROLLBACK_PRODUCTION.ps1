param(
    [string]$BackupName = "",
    [string]$BackendBackup = ""
)

$ErrorActionPreference = "Stop"

$SshKey       = "C:\Users\TMO Engineering\.ssh\id_ed25519_ssc_vps"
$VpsHost      = "root@202.10.36.201"
$RemoteRoot   = "/opt/ssc-central-rms"
$RemotePub    = "$RemoteRoot/public"
$RemoteBakDir = "$RemoteRoot/backups"
$LegacyBak    = "$RemoteRoot/public_backup_20261226"

function Invoke-RetrySsh {
    param([string]$Cmd, [string]$Label, [int]$MaxAttempts = 3)
    for ($i = 1; $i -le $MaxAttempts; $i++) {
        ssh -4 -i $SshKey -o ConnectTimeout=20 -o StrictHostKeyChecking=no $VpsHost $Cmd
        if ($LASTEXITCODE -eq 0) { return }
        Write-Warning "[$Label] Attempt $i/$MaxAttempts exited with $LASTEXITCODE"
        if ($i -lt $MaxAttempts) { Start-Sleep -Seconds 5 }
    }
    throw "[$Label] Failed after $MaxAttempts attempts."
}

if (-not $BackupName -and -not $BackendBackup) {
    Write-Host "=== Daftar Backup Production di VPS ===" -ForegroundColor Cyan
    $listCmd = "echo '--- /opt/ssc-central-rms/backups ---'; ls -lt $RemoteBakDir 2>/dev/null || echo '(belum ada)'; echo '--- legacy ---'; ls -ld $LegacyBak 2>/dev/null || echo '(tidak ada)'"
    Invoke-RetrySsh -Label "List Backups" -Cmd $listCmd
    Write-Host ""
    Write-Host "Untuk rollback, jalankan:" -ForegroundColor Yellow
    Write-Host "  .\3_ROLLBACK_PRODUCTION.ps1 -BackupName <NAMA_BACKUP_PUBLIC> [-BackendBackup <NAMA_BACKUP_PY>]"
    exit 0
}

Write-Host "=== Rollback Production ===" -ForegroundColor Cyan
$restoreCmd = "set -e; mkdir -p '$RemoteBakDir'; STAMP=`$(date +%Y%m%d_%H%M%S);"
if ($BackupName) {
    $restoreCmd += @"
 if [ -d "$RemoteBakDir/$BackupName" ]; then SRC="$RemoteBakDir/$BackupName"; elif [ "$BackupName" = "public_backup_20261226" ] && [ -d "$LegacyBak" ]; then SRC="$LegacyBak"; else echo "ERROR: Backup $BackupName tidak ditemukan!"; exit 2; fi;
 cp -a "$RemotePub" "$RemoteBakDir/pre_rollback_`$STAMP";
 rm -rf "$RemotePub"/*;
 cp -a "`$SRC"/. "$RemotePub"/;
 echo "WEB RESTORED FROM: `$SRC";
"@
}
if ($BackendBackup) {
    $restoreCmd += @"
 if [ ! -f "$RemoteBakDir/$BackendBackup" ]; then echo "ERROR: Backend backup $BackendBackup tidak ditemukan!"; exit 3; fi;
 cp -a "$RemoteRoot/central_server.py" "$RemoteBakDir/pre_rollback_central_server_`$STAMP.py";
 cp -a "$RemoteBakDir/$BackendBackup" "$RemoteRoot/central_server.py";
 systemctl restart ssc-central-rms && sleep 2 && systemctl is-active ssc-central-rms;
 echo "BACKEND RESTORED FROM: $BackendBackup";
"@
}

Invoke-RetrySsh -Label "Restore Backup" -Cmd $restoreCmd

Write-Host "=== Smoke Test https://arcaenergi.id ===" -ForegroundColor Cyan
Start-Sleep -Seconds 2
$webResp = Invoke-WebRequest -UseBasicParsing -Uri "https://arcaenergi.id" -TimeoutSec 15
$apiResp = Invoke-WebRequest -UseBasicParsing -Uri "https://arcaenergi.id/api/fleet" -TimeoutSec 15
Write-Host "  WEB => HTTP $($webResp.StatusCode)"
Write-Host "  API => HTTP $($apiResp.StatusCode)"
if ($webResp.StatusCode -ne 200 -or $apiResp.StatusCode -ne 200) {
    throw "Smoke test after rollback returned non-200 status!"
}
Write-Host "ROLLBACK SUKSES!" -ForegroundColor Green
