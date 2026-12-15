# Sauvegarde datée de la base MyFitTrack (serveur arrêté de préférence)
$root = Split-Path -Parent $PSScriptRoot
$dest = Join-Path $root "backups"
New-Item -ItemType Directory -Force -Path $dest | Out-Null
$stamp = Get-Date -Format "yyyyMMdd-HHmmss"
foreach ($f in "myfittrack.db","myfittrack.db-wal","myfittrack.db-shm") {
  $p = Join-Path $root "db\$f"
  if (Test-Path $p) { Copy-Item $p (Join-Path $dest "$f-$stamp") }
}
Write-Output "Sauvegarde créée dans backups (horodatage $stamp)"
