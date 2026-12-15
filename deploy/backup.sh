#!/usr/bin/env bash
# Sauvegarde quotidienne de la base (copie cohérente à chaud), 14 jours conservés.
set -euo pipefail
APP=/opt/myfittrack
DEST="$APP/backups"
mkdir -p "$DEST"
STAMP="$(date +%Y%m%d-%H%M%S)"
sqlite3 "$APP/db/myfittrack.db" ".backup '$DEST/myfittrack-$STAMP.db'"
chown myfittrack:myfittrack "$DEST/myfittrack-$STAMP.db"; chmod 600 "$DEST/myfittrack-$STAMP.db"
find "$DEST" -name 'myfittrack-*.db' -mtime +14 -delete
echo "$(date -Is) sauvegarde $STAMP ok"
