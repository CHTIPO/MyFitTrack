#!/usr/bin/env bash
# MyFitTrack : installation sur une machine Ubuntu (ex. Oracle Cloud Always Free).
# Usage : sudo bash setup.sh monsite.duckdns.org vous@exemple.fr
set -euo pipefail
DOMAIN="${1:-}"; ADMIN="${2:-}"
[[ -n "$DOMAIN" && -n "$ADMIN" ]] || { echo "Usage : sudo bash setup.sh <domaine> <e-mail administrateur>"; exit 1; }
[[ $EUID -eq 0 ]] || { echo "Lancez avec sudo."; exit 1; }
HERE="$(cd "$(dirname "$0")" && pwd)"; SRC="$(dirname "$HERE")"
APP=/opt/myfittrack

echo "== 1/6 Paquets (Node.js 22, Caddy, sqlite3)"
export DEBIAN_FRONTEND=noninteractive
apt-get update -y
apt-get install -y curl ca-certificates gnupg debian-keyring debian-archive-keyring apt-transport-https sqlite3 iptables-persistent
if ! command -v node >/dev/null || [[ "$(node -p 'process.versions.node.split(".")[0]')" -lt 22 ]]; then
  curl -fsSL https://deb.nodesource.com/setup_22.x | bash -
  apt-get install -y nodejs
fi
if ! command -v caddy >/dev/null; then
  curl -1sLf 'https://dl.cloudsmith.io/public/caddy/stable/gpg.key' | gpg --dearmor -o /usr/share/keyrings/caddy-stable-archive-keyring.gpg
  curl -1sLf 'https://dl.cloudsmith.io/public/caddy/stable/debian.deb.txt' > /etc/apt/sources.list.d/caddy-stable.list
  apt-get update -y && apt-get install -y caddy
fi
node -e 'require("node:sqlite")' 2>/dev/null || { echo "Node.js >= 22.13 requis (node:sqlite)."; exit 1; }

echo "== 2/6 Utilisateur et fichiers"
id myfittrack >/dev/null 2>&1 || useradd --system --home "$APP" --shell /usr/sbin/nologin myfittrack
mkdir -p "$APP"
cp -r "$SRC/server" "$SRC/app" "$APP/"
mkdir -p "$APP/db/export" "$APP/backups"
cp -n "$SRC/db/export/"*.json "$APP/db/export/" 2>/dev/null || true
# la base de démonstration n'est copiée que si aucune base n'existe déjà (ne jamais écraser la production)
[[ -f "$APP/db/myfittrack.db" ]] || { [[ -f "$SRC/db/myfittrack.db" ]] && cp "$SRC/db/myfittrack.db" "$APP/db/myfittrack.db" || true; }

echo "== 3/6 Configuration (.env)"
if [[ ! -f "$APP/.env" ]]; then
  cat > "$APP/.env" <<EOF
PORT=3000
HOST=127.0.0.1
APP_URL=https://$DOMAIN
COOKIE_SECURE=1
TRUST_PROXY=1
ADMIN_EMAIL=$ADMIN
ADMIN_FIRST=Admin
ADMIN_LAST=Coach
# Renseignez le SMTP pour envoyer les mots de passe temporaires (voir GUIDE.md) :
#SMTP_HOST=smtp.gmail.com
#SMTP_PORT=465
#SMTP_SECURE=ssl
#SMTP_USER=
#SMTP_PASS=
#SMTP_FROM=MyFitTrack <vous@gmail.com>
EOF
fi
chown -R myfittrack:myfittrack "$APP"
chmod 600 "$APP/.env"

echo "== 4/6 Service systemd"
cp "$HERE/myfittrack.service" /etc/systemd/system/myfittrack.service
systemctl daemon-reload
systemctl enable myfittrack
systemctl restart myfittrack

echo "== 5/6 HTTPS (Caddy)"
sed "s/{{DOMAIN}}/$DOMAIN/g" "$HERE/Caddyfile" > /etc/caddy/Caddyfile
systemctl enable caddy
systemctl reload caddy || systemctl restart caddy

echo "== 6/6 Pare-feu local et sauvegarde quotidienne"
# Les images Ubuntu d'Oracle bloquent les ports par défaut : ouvrir 80 et 443 (en plus de la règle réseau côté console Oracle)
for port in 80 443; do
  iptables -C INPUT -p tcp --dport "$port" -j ACCEPT 2>/dev/null || iptables -I INPUT 6 -p tcp --dport "$port" -j ACCEPT
done
netfilter-persistent save >/dev/null 2>&1 || true
install -m 755 "$HERE/backup.sh" /usr/local/bin/myfittrack-backup
echo "17 3 * * * root /usr/local/bin/myfittrack-backup >> /var/log/myfittrack-backup.log 2>&1" > /etc/cron.d/myfittrack-backup

echo
echo "Terminé. Vérification : systemctl status myfittrack --no-pager"
echo "Premier mot de passe administrateur (si le SMTP n'est pas configuré) :"
echo "  sudo cat $APP/outbox/*.txt"
echo "Application : https://$DOMAIN"
