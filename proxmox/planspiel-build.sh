#!/usr/bin/env bash
# Baut das Planspiel aus dem Quellcode in /opt/planspiel, richtet nginx ein und startet die Dienste neu.
set -Eeuo pipefail
umask 022
export PATH="/usr/local/sbin:/usr/local/bin:/usr/sbin:/usr/bin:/sbin:/bin"
cd /opt/planspiel
set -a
# shellcheck disable=SC1091
. ./.env
set +a

export NODE_OPTIONS="--max-old-space-size=4096"
echo "==> Abhängigkeiten installieren und bauen"
npm run deployment

DIST=/opt/planspiel/frontend/dist/fuesim-digital
echo "==> Impressum/Datenschutz/Lizenz einspielen"
mkdir -p "$DIST/assets/about"
cp -f proxmox/about/*.html "$DIST/assets/about/"

echo "==> Anleitung (mdbook, optional)"
if ! command -v mdbook >/dev/null 2>&1; then
    case "$(dpkg --print-architecture)" in
        amd64) MDARCH=x86_64-unknown-linux-gnu ;;
        arm64) MDARCH=aarch64-unknown-linux-musl ;;
        *) MDARCH="" ;;
    esac
    if [ -n "$MDARCH" ]; then
        curl -fsSL "https://github.com/rust-lang/mdBook/releases/download/v0.5.3/mdbook-v0.5.3-${MDARCH}.tar.gz" | tar -xz -C /usr/local/bin mdbook \
            || echo "WARNUNG: mdbook konnte nicht installiert werden – Hilfe/Anleitung bleibt leer."
    fi
fi
if command -v mdbook >/dev/null 2>&1; then
    (cd docs && mdbook build) || echo "WARNUNG: Anleitung konnte nicht gebaut werden."
fi

echo "==> Dateirechte (nginx muss das Frontend lesen dürfen, .env bleibt privat)"
chmod 755 /opt/planspiel
chmod -R o+rX /opt/planspiel/frontend /opt/planspiel/docs 2>/dev/null || true
chmod 600 /opt/planspiel/.env

echo "==> nginx konfigurieren"
sed -e "s|/usr/local/app/frontend|${DIST}|" \
    -e "s|/usr/local/app/docs/|/opt/planspiel/docs/book/|" \
    -e "s/client_max_body_size [0-9]\+[A-Za-z]\?;/client_max_body_size ${DFM_UPLOAD_LIMIT:-200m};/" \
    docker/nginx-fuesim-digital.conf > /etc/nginx/sites-available/planspiel
# Eigene Bilder (Fahrzeuge, Symbole): Dateien in /var/lib/planspiel/eigene-bilder legen,
# im Formular als Bildadresse /eigene-bilder/<datei> eintragen.
mkdir -p /var/lib/planspiel/eigene-bilder
chmod 755 /var/lib/planspiel /var/lib/planspiel/eigene-bilder
chmod -R a+rX /var/lib/planspiel/eigene-bilder
sed -i '/^    location \/assets\/about {/i\    location /eigene-bilder/ {\n        alias /var/lib/planspiel/eigene-bilder/;\n        expires 1h;\n    }\n' /etc/nginx/sites-available/planspiel
grep -q "location /eigene-bilder/" /etc/nginx/sites-available/planspiel \
    || echo "WARNUNG: nginx-Block für eigene Bilder konnte nicht eingefügt werden."
ln -sf /etc/nginx/sites-available/planspiel /etc/nginx/sites-enabled/planspiel
rm -f /etc/nginx/sites-enabled/default
nginx -t
systemctl enable nginx >/dev/null 2>&1
systemctl reload nginx 2>/dev/null || systemctl restart nginx

echo "==> Dienste (neu) starten"
systemctl restart planspiel
echo "Version: $(cat VERSION 2>/dev/null || echo unbekannt)"
