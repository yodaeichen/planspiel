#!/usr/bin/env bash
# Aktualisiert planspiel auf den aktuellen Stand des Branches und baut neu.
set -Eeuo pipefail
cd /opt/planspiel
planspiel-backup || echo "Backup fehlgeschlagen – fahre trotzdem fort" >&2
git pull --ff-only
docker compose -f docker-compose.prod.yml up -d --build
docker image prune -f >/dev/null
echo "Version: $(cat VERSION 2>/dev/null || echo unbekannt)"
