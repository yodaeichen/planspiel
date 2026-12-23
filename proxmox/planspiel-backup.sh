#!/usr/bin/env bash
# Sichert Datenbank, .env und Login-Daten nach /var/backups/planspiel (letzte 14 bleiben).
set -Eeuo pipefail
cd /opt/planspiel
DEST=/var/backups/planspiel
TS="$(date +%Y%m%d-%H%M%S)"
TMP="$(mktemp -d)"
mkdir -p "$DEST"
# shellcheck disable=SC1091
. ./.env
docker compose -f docker-compose.prod.yml exec -T db pg_dump -U "$DFM_DB_USER" "$DFM_DB_NAME" > "$TMP/db.sql"
cp .env "$TMP/env"
tar -C /opt/planspiel -czf "$TMP/authelia-data.tar.gz" authelia-data
tar -C "$TMP" -czf "$DEST/planspiel-$TS.tar.gz" db.sql env authelia-data.tar.gz
chmod 600 "$DEST/planspiel-$TS.tar.gz"
rm -rf "$TMP"
ls -1t "$DEST"/planspiel-*.tar.gz | tail -n +15 | xargs -r rm -f
echo "Backup: $DEST/planspiel-$TS.tar.gz"
