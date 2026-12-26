$procs = Get-Process
foreach ($p in $procs) {
    if ($p.MainWindowTitle -ne "") {
        Write-Output "$($p.Id): $($p.ProcessName) | $($p.MainWindowTitle)"
    }
}

