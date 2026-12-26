#!/usr/bin/env bash
# Sichert Datenbank, .env und Login-Daten nach /var/backups/planspiel (die letzten 14 bleiben).
set -Eeuo pipefail
export PATH="/usr/local/sbin:/usr/local/bin:/usr/sbin:/usr/bin:/sbin:/bin"
cd /opt/planspiel
set -a
# shellcheck disable=SC1091
. ./.env
set +a
DEST=/var/backups/planspiel
TS="$(date +%Y%m%d-%H%M%S)"
TMP="$(mktemp -d)"
mkdir -p "$DEST"
PGPASSWORD="$DFM_DB_PASSWORD" pg_dump -h "$DFM_DB_HOST" -p "$DFM_DB_PORT" -U "$DFM_DB_USER" "$DFM_DB_NAME" > "$TMP/db.sql"
cp .env "$TMP/env"
tar -C / -czf "$TMP/authelia.tar.gz" etc/authelia var/lib/authelia
mkdir -p /var/lib/planspiel/eigene-bilder
tar -C / -czf "$TMP/bilder.tar.gz" var/lib/planspiel/eigene-bilder
tar -C "$TMP" -czf "$DEST/planspiel-$TS.tar.gz" db.sql env authelia.tar.gz bilder.tar.gz
chmod 600 "$DEST/planspiel-$TS.tar.gz"
rm -rf "$TMP"
ls -1t "$DEST"/planspiel-*.tar.gz | tail -n +15 | xargs -r rm -f
echo "Backup: $DEST/planspiel-$TS.tar.gz"
