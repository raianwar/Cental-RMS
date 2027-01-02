# Panduan DevOps & CI/CD — Central Cloud RMS (`arcaenergi.id`)

Alur aman agar perubahan tampilan web selalu dites di laptop (**Staging**) sebelum naik ke server live (**Production**), lengkap dengan snapshot backup & rollback cepat.

## Struktur Branch & Tag Git
- **`main`** — Branch stabil yang selalu mencerminkan **Production** (`arcaenergi.id`).
- **`v1.0.0-prod`** — Tag baseline production sebelum redesign UI dimulai.
- **`dev-ui`** — Branch khusus pengerjaan & eksperimen tampilan baru di laptop.

## 1. Jalankan Preview Lokal (Staging)
Klik ganda **`1_START_STAGING_LOCAL.bat`** atau jalankan:
```powershell
python "c:\Raihan\Project\SSC Panel Surya\01_RMS\05_Central_Cloud_RMS\devops\staging_server.py"
```
Buka browser di **`http://127.0.0.1:8090`**.
- File UI diambil langsung dari `..\public\` (**tanpa cache**, cukup refresh browser).
- `GET /api/*` diteruskan read-only ke `https://arcaenergi.id/api/*` (data live asli dari lapangan).
- Seluruh `POST/PUT/DELETE/PATCH` ke `/api/*` otomatis diblokir (`HTTP 403`) agar aman dari perubahan tak sengaja ke production.

## 2. Commit & Merge ke Production (Setelah ACC)
```powershell
$git = "C:\Program Files\Git\cmd\git.exe"
& $git add 05_Central_Cloud_RMS/public
& $git commit -m "Update tampilan web Control Center RMS"
& $git checkout main
& $git merge dev-ui
& $git push origin main
```

## 3. Deploy ke VPS Production (`arcaenergi.id`)
```powershell
powershell -ExecutionPolicy Bypass -File "c:\Raihan\Project\SSC Panel Surya\01_RMS\05_Central_Cloud_RMS\devops\2_DEPLOY_TO_PRODUCTION.ps1"
```
Script otomatis menjalankan:
1. Cek branch Git aktif.
2. Build proteksi/obfuscation (`node build_protected_web.mjs`).
3. Sanity check file & syntax (`node --check`).
4. Snapshot backup `/opt/ssc-central-rms/public` ke `/opt/ssc-central-rms/backups/public_YYYYMMDD_HHMMSS`.
5. Upload hasil build ke VPS (`scp -4`).
6. Smoke test `https://arcaenergi.id` & `/api/fleet`.

## 4. Rollback Cepat (Jika Ada Masalah)
Lihat daftar backup di VPS:
```powershell
powershell -ExecutionPolicy Bypass -File "c:\Raihan\Project\SSC Panel Surya\01_RMS\05_Central_Cloud_RMS\devops\3_ROLLBACK_PRODUCTION.ps1"
```
Kembalikan ke backup tertentu:
```powershell
powershell -ExecutionPolicy Bypass -File "c:\Raihan\Project\SSC Panel Surya\01_RMS\05_Central_Cloud_RMS\devops\3_ROLLBACK_PRODUCTION.ps1" -BackupName public_YYYYMMDD_HHMMSS
```
*(Script otomatis membuat `pre_rollback_*` sebelum menimpa sehingga rollback pun bisa dibatalkan.)*
