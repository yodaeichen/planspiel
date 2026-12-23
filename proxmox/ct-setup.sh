#!/usr/bin/env bash
# planspiel – Einrichtung INNERHALB des LXC-Containers.
# Wird von proxmox/install.sh per "pct push" + "pct exec" gestartet.
# Erwartet /root/planspiel-install.env mit PS_* Variablen.
set -Eeuo pipefail

ENV_FILE="${1:-/root/planspiel-install.env}"
[ -r "$ENV_FILE" ] || { echo "FEHLER: $ENV_FILE nicht lesbar" >&2; exit 1; }
# shellcheck disable=SC1090
. "$ENV_FILE"

APP_DIR=/opt/planspiel
export DEBIAN_FRONTEND=noninteractive

log() { printf '\n\033[1;34m==>\033[0m %s\n' "$*"; }
rand() { openssl rand -hex "${1:-24}"; }

log "Pakete installieren"
apt-get update -qq
apt-get install -y -qq ca-certificates curl git openssl locales tzdata >/dev/null
sed -i 's/^# *de_DE.UTF-8/de_DE.UTF-8/' /etc/locale.gen
locale-gen >/dev/null
update-locale LANG=de_DE.UTF-8
ln -sf /usr/share/zoneinfo/Europe/Berlin /etc/localtime

if ! command -v docker >/dev/null 2>&1; then
    log "Docker installieren"
    curl -fsSL https://get.docker.com | sh >/dev/null
fi
docker compose version >/dev/null

log "Quellcode holen ($PS_REPO @ $PS_BRANCH)"
if [ -d "$APP_DIR/.git" ]; then
    git -C "$APP_DIR" fetch origin "$PS_BRANCH" && git -C "$APP_DIR" checkout "$PS_BRANCH" && git -C "$APP_DIR" pull --ff-only
else
    git clone --branch "$PS_BRANCH" "https://github.com/${PS_REPO}.git" "$APP_DIR"
fi
cd "$APP_DIR"

PUBLIC_URL="https://${PS_DOMAIN}"
AUTH_URL="https://${PS_AUTH_DOMAIN}"
COOKIE_DOMAIN="${PS_AUTH_DOMAIN#*.}"

if [ ! -f .env ]; then
    log "Zugangsdaten und .env erzeugen"
    DB_PASS="$(rand 16)"
    OIDC_SECRET="$(rand 24)"
    umask 077
    cat > .env <<ENV
# Von proxmox/install.sh erzeugt – enthält Geheimnisse, nicht ins Git einchecken.
DFM_WEBSOCKET_PORT=3200
DFM_HTTP_PORT=3201
DFM_HTTP_BACKEND_URL=${PUBLIC_URL}
DFM_HTTP_FRONTEND_URL=${PUBLIC_URL}
DFM_UPLOAD_LIMIT=200m
DFM_AUTO_DELETE_DAYS=30
DFM_USE_DB=true
DFM_DB_USER=planspiel
DFM_DB_PASSWORD=${DB_PASS}
DFM_DB_NAME=planspiel
DFM_DB_HOST=db
DFM_DB_PORT=5432
DFM_AUTH_URL=${AUTH_URL}
DFM_AUTH_CLIENT_ID=planspiel
DFM_AUTH_CLIENT_SECRET=${OIDC_SECRET}
DFM_PARALLEL_EXERCISES_ENABLED=true
ENV
    umask 022
else
    log ".env existiert bereits – bleibt unverändert"
    OIDC_SECRET="$(sed -n 's/^DFM_AUTH_CLIENT_SECRET=//p' .env)"
fi

if [ ! -f authelia-data/configuration.yml ]; then
    log "Authelia (Login) konfigurieren"
    mkdir -p authelia-data
    AUTHELIA_IMG=docker.io/authelia/authelia:4.39.16
    docker pull -q "$AUTHELIA_IMG" >/dev/null

    PW_HASH="$(docker run --rm "$AUTHELIA_IMG" authelia crypto hash generate argon2 --password "$PS_ADMIN_PASS" | sed -n 's/^Digest: //p')"
    SECRET_HASH="$(docker run --rm "$AUTHELIA_IMG" authelia crypto hash generate pbkdf2 --variant sha512 --password "$OIDC_SECRET" | sed -n 's/^Digest: //p')"
    [ -n "$PW_HASH" ] && [ -n "$SECRET_HASH" ] || { echo "FEHLER: Authelia-Hash konnte nicht erzeugt werden" >&2; exit 1; }

    KEYDIR="$(mktemp -d)"
    docker run --rm -v "$KEYDIR:/keys" "$AUTHELIA_IMG" authelia crypto pair rsa generate --bits 4096 --directory /keys >/dev/null
    PRIVATE_KEY="$(sed 's/^/                  /' "$KEYDIR/private.pem")"
    rm -rf "$KEYDIR"

    umask 077
    cat > authelia-data/users.yml <<USERS
users:
    ${PS_ADMIN_USER}:
        disabled: false
        displayname: '${PS_ADMIN_USER}'
        password: '${PW_HASH}'
        email: '${PS_ADMIN_MAIL}'
        groups:
            - 'admins'
            - 'users'
USERS
    cat > authelia-data/configuration.yml <<CONF
server:
    address: 'tcp://:9091'
log:
    level: 'info'
theme: 'auto'
authentication_backend:
    password_reset:
        disable: true
    password_change:
        disable: true
    file:
        path: '/config/users.yml'
        watch: true
access_control:
    default_policy: 'one_factor'
session:
    secret: '$(rand 32)'
    cookies:
        - domain: '${COOKIE_DOMAIN}'
          authelia_url: '${AUTH_URL}'
          default_redirection_url: '${PUBLIC_URL}'
storage:
    encryption_key: '$(rand 32)'
    local:
        path: '/config/db.sqlite3'
notifier:
    filesystem:
        filename: '/config/notification.txt'
identity_providers:
    oidc:
        hmac_secret: '$(rand 32)'
        jwks:
            - key: |
${PRIVATE_KEY}
        clients:
            - client_id: 'planspiel'
              client_name: 'Planspiel'
              client_secret: '${SECRET_HASH}'
              public: false
              redirect_uris:
                  - '${PUBLIC_URL}/api/auth/oidc-callback'
              authorization_policy: 'one_factor'
              scopes:
                  - 'openid'
                  - 'groups'
                  - 'email'
                  - 'profile'
              grant_types:
                  - 'refresh_token'
                  - 'authorization_code'
              token_endpoint_auth_method: 'client_secret_post'
CONF
    umask 022
else
    log "Authelia-Konfiguration existiert bereits – bleibt unverändert"
fi

log "Wartungs-Befehle installieren"
install -m 0755 proxmox/planspiel-update.sh /usr/local/bin/planspiel-update
install -m 0755 proxmox/planspiel-backup.sh /usr/local/bin/planspiel-backup

log "Bauen und starten (der erste Build dauert 10-20 Minuten)"
docker compose -f docker-compose.prod.yml up -d --build

log "Warte auf die Anwendung"
for _ in $(seq 1 60); do
    if curl -fsS -o /dev/null http://127.0.0.1/; then
        echo "Anwendung antwortet auf Port 80."
        ok=1; break
    fi
    sleep 5
done
if [ -z "${ok:-}" ]; then
    echo "WARNUNG: Port 80 antwortet noch nicht. Häufigste Ursache: DNS/NPM für ${PS_AUTH_DOMAIN} fehlt noch,"
    echo "         das Backend startet erst, wenn ${AUTH_URL} erreichbar ist (Neustart-Schleife ist normal)."
    echo "         Prüfen: docker compose -f ${APP_DIR}/docker-compose.prod.yml logs -f app"
fi

rm -f "$ENV_FILE"
log "Fertig"
