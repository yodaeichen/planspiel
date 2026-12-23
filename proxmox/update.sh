#!/usr/bin/env bash
# planspiel – Update vom Proxmox-Host aus (sichert vorher, holt neuen Stand, baut neu).
#
#   bash -c "$(curl -fsSL https://raw.githubusercontent.com/yodaeichen/planspiel/dev/proxmox/update.sh)"
#
# Optional mit Container-ID:  bash update.sh 105
set -Eeuo pipefail

die() { echo "FEHLER: $*" >&2; exit 1; }
[ "$(id -u)" -eq 0 ] || die "Bitte als root auf dem Proxmox-Host ausführen."
command -v pct >/dev/null || die "pct nicht gefunden – das Script gehört auf einen Proxmox-Host."

CTID="${1:-}"
if [ -z "$CTID" ]; then
    found=()
    while read -r id; do
        [ -n "$id" ] || continue
        if grep -q '^tags:.*planspiel' < <(pct config "$id"); then found+=("$id"); fi
    done < <(pct list | awk 'NR>1{print $1}')
    case "${#found[@]}" in
        0) die "Kein Container mit dem Tag 'planspiel' gefunden. Container-ID als Parameter angeben." ;;
        1) CTID="${found[0]}" ;;
        *) die "Mehrere planspiel-Container gefunden (${found[*]}). Container-ID als Parameter angeben." ;;
    esac
fi

if ! pct exec "$CTID" -- test -x /usr/local/bin/planspiel-update; then
    echo "Container $CTID hat kein planspiel-update – die Installation wurde dort nicht abgeschlossen." >&2
    echo "Setup erneut starten (läuft sicher mehrfach, zeigt den Fehler an):" >&2
    echo "  pct exec $CTID -- bash /root/ct-setup.sh /root/planspiel-install.env" >&2
    exit 1
fi

echo ">> Update in Container $CTID"
pct exec "$CTID" -- /usr/local/bin/planspiel-update
