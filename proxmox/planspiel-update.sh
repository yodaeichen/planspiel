#!/usr/bin/env bash
# Aktualisiert das Planspiel auf den aktuellen Stand des Branches und baut neu (vorher Backup).
set -Eeuo pipefail
export PATH="/usr/local/sbin:/usr/local/bin:/usr/sbin:/usr/bin:/sbin:/bin"
cd /opt/planspiel
planspiel-backup || echo "Backup fehlgeschlagen – fahre trotzdem fort" >&2
git pull --ff-only
planspiel-build
