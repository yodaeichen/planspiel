#!/usr/bin/env bash
# planspiel – Proxmox-Installer (läuft auf dem Proxmox-Host)
#
#   bash -c "$(curl -fsSL https://raw.githubusercontent.com/yodaeichen/planspiel/dev/proxmox/install.sh)"
#
# Legt einen Debian-LXC an und installiert das Planspiel direkt (Node.js, PostgreSQL, nginx, Authelia) – ohne Docker.
set -Eeuo pipefail

PS_REPO="${PS_REPO:-yodaeichen/planspiel}"
PS_BRANCH="${PS_BRANCH:-dev}"
RAW="https://raw.githubusercontent.com/${PS_REPO}/${PS_BRANCH}/proxmox"
TITLE="Planspiel – Installer"

die() { echo "FEHLER: $*" >&2; exit 1; }
[ "$(id -u)" -eq 0 ] || die "Bitte als root auf dem Proxmox-Host ausführen."
command -v pct >/dev/null || die "pct nicht gefunden – das Script gehört auf einen Proxmox-Host."
command -v whiptail >/dev/null || die "whiptail fehlt (apt install whiptail)."

ask() { # ask "Frage" "Standard" -> Antwort
    local v
    v=$(whiptail --title "$TITLE" --inputbox "$1" 10 72 "$2" 3>&1 1>&2 2>&3) || exit 1
    printf '%s' "$v"
}
askpw() {
    local a b
    while :; do
        a=$(whiptail --title "$TITLE" --passwordbox "$1 (mind. 12 Zeichen)" 10 72 3>&1 1>&2 2>&3) || exit 1
        b=$(whiptail --title "$TITLE" --passwordbox "Passwort wiederholen" 10 72 3>&1 1>&2 2>&3) || exit 1
        if [ "$a" != "$b" ]; then whiptail --msgbox "Die Passwörter stimmen nicht überein." 8 50; continue; fi
        if [ "${#a}" -lt 12 ]; then whiptail --msgbox "Mindestens 12 Zeichen." 8 50; continue; fi
        break
    done
    printf '%s' "$a"
}
pick_storage() { # pick_storage <content> <Titel>
    local items=() name type
    while read -r name type _; do items+=("$name" "$type"); done < <(pvesm status -content "$1" | awk 'NR>1{print $1,$2}')
    [ "${#items[@]}" -gt 0 ] || die "Kein Storage mit Inhaltstyp '$1' gefunden."
    if [ "${#items[@]}" -eq 2 ]; then printf '%s' "${items[0]}"; return; fi
    whiptail --title "$TITLE" --menu "$2" 16 60 6 "${items[@]}" 3>&1 1>&2 2>&3 || exit 1
}

whiptail --title "$TITLE" --yesno "Dieses Script legt einen neuen LXC-Container an und installiert planspiel (Testbetrieb).\n\nFortfahren?" 11 70 || exit 0

CTID=$(ask "Container-ID" "$(pvesh get /cluster/nextid)")
pct status "$CTID" >/dev/null 2>&1 && die "Container $CTID existiert bereits."
CT_HOSTNAME=$(ask "Hostname" "planspiel")
CORES=$(ask "CPU-Kerne" "4")
RAM=$(ask "Arbeitsspeicher in MB (der Build braucht mind. 6144)" "8192")
DISK=$(ask "Festplatte in GB" "32")
ROOTFS_STORAGE=$(pick_storage rootdir "Storage für den Container")
TPL_STORAGE=$(pick_storage vztmpl "Storage für die Debian-Vorlage")
BRIDGE=$(ask "Netzwerk-Bridge" "vmbr0")
IPCFG=$(ask "IP-Adresse (CIDR, z.B. 192.168.178.245/24) oder 'dhcp'" "dhcp")
GW=""
if [ "$IPCFG" != "dhcp" ]; then GW=$(ask "Gateway" "192.168.178.1"); fi
VLAN=$(ask "VLAN-Tag (leer = keins)" "")
PS_DOMAIN=$(ask "Domain für planspiel (Reverse Proxy)" "planspiel.lg-eichen.de")
PS_AUTH_DOMAIN=$(ask "Domain für den Login (Authelia, eigene Domain nötig)" "auth-planspiel.lg-eichen.de")
PS_ADMIN_USER=$(ask "Benutzername für den ersten Login" "admin")
PS_ADMIN_MAIL=$(ask "E-Mail-Adresse dieses Benutzers" "admin@lg-eichen.de")
PS_ADMIN_PASS=$(askpw "Passwort für $PS_ADMIN_USER")

echo ">> Debian-Vorlage bereitstellen"
pveam update >/dev/null
TEMPLATE=$(pveam available --section system | awk '{print $2}' | grep '^debian-12-standard' | sort -V | tail -n1)
[ -n "$TEMPLATE" ] || die "Keine Debian-12-Vorlage gefunden."
grep -q "$TEMPLATE" < <(pveam list "$TPL_STORAGE") || pveam download "$TPL_STORAGE" "$TEMPLATE"

NET="name=eth0,bridge=${BRIDGE}"
if [ "$IPCFG" = "dhcp" ]; then NET="${NET},ip=dhcp"; else NET="${NET},ip=${IPCFG},gw=${GW}"; fi
[ -n "$VLAN" ] && NET="${NET},tag=${VLAN}"

echo ">> Container $CTID anlegen"
pct create "$CTID" "${TPL_STORAGE}:vztmpl/${TEMPLATE}" \
    --hostname "$CT_HOSTNAME" --cores "$CORES" --memory "$RAM" --swap 2048 \
    --rootfs "${ROOTFS_STORAGE}:${DISK}" --net0 "$NET" \
    --unprivileged 1 --features nesting=1 --onboot 1 \
    --ostype debian --tags planspiel
pct start "$CTID"

echo ">> Warte auf Netzwerk im Container"
for _ in $(seq 1 30); do
    pct exec "$CTID" -- getent hosts deb.debian.org >/dev/null 2>&1 && ok=1 && break
    sleep 2
done
[ -n "${ok:-}" ] || die "Container hat kein Netzwerk/DNS (Bridge, IP, Gateway prüfen). Container $CTID bleibt zur Analyse bestehen."

echo ">> Installations-Script laden und in den Container kopieren"
TMPD=$(mktemp -d)
trap 'rm -rf "$TMPD"' EXIT
curl -fsSL "$RAW/ct-setup.sh" -o "$TMPD/ct-setup.sh" || die "Download von $RAW/ct-setup.sh fehlgeschlagen (Repo öffentlich? Branch korrekt?)"
umask 077
{
    printf 'PS_REPO=%q\n' "$PS_REPO"
    printf 'PS_BRANCH=%q\n' "$PS_BRANCH"
    printf 'PS_DOMAIN=%q\n' "$PS_DOMAIN"
    printf 'PS_AUTH_DOMAIN=%q\n' "$PS_AUTH_DOMAIN"
    printf 'PS_ADMIN_USER=%q\n' "$PS_ADMIN_USER"
    printf 'PS_ADMIN_MAIL=%q\n' "$PS_ADMIN_MAIL"
    printf 'PS_ADMIN_PASS=%q\n' "$PS_ADMIN_PASS"
} > "$TMPD/planspiel-install.env"
pct push "$CTID" "$TMPD/ct-setup.sh" /root/ct-setup.sh --perms 0700
pct push "$CTID" "$TMPD/planspiel-install.env" /root/planspiel-install.env --perms 0600

echo ">> Installation im Container (dauert, v.a. der Build)"
if ! pct exec "$CTID" -- bash /root/ct-setup.sh /root/planspiel-install.env; then
    echo "FEHLER: Die Installation im Container $CTID ist fehlgeschlagen (Meldung siehe oben)." >&2
    echo "Nach Behebung erneut starten (läuft sicher mehrfach):" >&2
    echo "  pct exec $CTID -- bash /root/ct-setup.sh /root/planspiel-install.env" >&2
    exit 1
fi
pct exec "$CTID" -- rm -f /root/ct-setup.sh

CT_IP=$(pct exec "$CTID" -- hostname -I 2>/dev/null | awk '{print $1}')
cat <<MSG

============================================================
 planspiel ist installiert (Container $CTID, IP ${CT_IP:-?})

 Jetzt im Nginx Proxy Manager zwei Proxy Hosts anlegen
 (SSL: Wildcard-Zertifikat, "Force SSL" an):

   ${PS_DOMAIN}       -> http://${CT_IP:-<CT-IP>}:80     Websockets Support: AN
   ${PS_AUTH_DOMAIN}  -> http://${CT_IP:-<CT-IP>}:9091   Websockets: aus

 Pi-hole: beide Namen als lokale DNS-Einträge auf die NPM-IP legen.
 Wichtig: ${PS_AUTH_DOMAIN} muss auch aus dem Container auflösbar sein.

 Login: Benutzer "${PS_ADMIN_USER}" mit dem eben gewählten Passwort.
 Update:  pct exec $CTID -- planspiel-update
 Backup:  pct exec $CTID -- planspiel-backup
============================================================
MSG
