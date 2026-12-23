#!/usr/bin/env bash
# Planspiel – Einrichtung INNERHALB des LXC-Containers (ohne Docker).
# Wird von proxmox/install.sh per "pct push" + "pct exec" gestartet; läuft gefahrlos mehrfach.
# Erwartet /root/planspiel-install.env mit PS_* Variablen.
set -Eeuo pipefail

ENV_FILE="${1:-/root/planspiel-install.env}"
[ -r "$ENV_FILE" ] || { echo "FEHLER: $ENV_FILE nicht lesbar" >&2; exit 1; }
# shellcheck disable=SC1090
. "$ENV_FILE"

APP_DIR=/opt/planspiel
AUTHELIA_VERSION=4.39.16
PG_VERSION=18
umask 022
export DEBIAN_FRONTEND=noninteractive
export LC_ALL=C.UTF-8 LANG=C.UTF-8
export PATH="/usr/local/sbin:/usr/local/bin:/usr/sbin:/usr/bin:/sbin:/bin"

log() { printf '\n\033[1;34m==>\033[0m %s\n' "$*"; }
rand() { openssl rand -hex "${1:-24}"; }
env_get() { sed -n "s/^$1=//p" "$APP_DIR/.env" | head -n1; }

log "Basis-Pakete"
apt-get update -qq
apt-get install -y -qq ca-certificates curl git jq openssl zip xz-utils gnupg nginx build-essential python3 locales tzdata >/dev/null
sed -i 's/^# *de_DE.UTF-8/de_DE.UTF-8/' /etc/locale.gen
locale-gen >/dev/null
update-locale LANG=de_DE.UTF-8
ln -sf /usr/share/zoneinfo/Europe/Berlin /etc/localtime

log "Quellcode holen ($PS_REPO @ $PS_BRANCH)"
if [ -d "$APP_DIR/.git" ]; then
    git -C "$APP_DIR" fetch origin "$PS_BRANCH"
    git -C "$APP_DIR" checkout "$PS_BRANCH"
    git -C "$APP_DIR" pull --ff-only
else
    git clone --branch "$PS_BRANCH" "https://github.com/${PS_REPO}.git" "$APP_DIR"
fi
cd "$APP_DIR"

log "Node.js (Version laut package.json)"
NODE_PREFIX="$(jq -r '.devEngines.runtime.version' package.json | tr -d '~^')"; NODE_PREFIX="${NODE_PREFIX%.*}"
NPM_RANGE="$(jq -r '.devEngines.packageManager.version' package.json)"
NPM_PREFIX="$(printf '%s' "$NPM_RANGE" | tr -d '~^')"; NPM_PREFIX="${NPM_PREFIX%.*}"
if ! grep -q "^v${NODE_PREFIX}\." < <(node -v 2>/dev/null); then
    case "$(dpkg --print-architecture)" in
        amd64) NODE_ARCH=x64 ;;
        arm64) NODE_ARCH=arm64 ;;
        *) echo "FEHLER: Architektur wird nicht unterstützt" >&2; exit 1 ;;
    esac
    NODE_VER="$(curl -fsSL https://nodejs.org/dist/index.json | jq -r --arg p "v${NODE_PREFIX}." '[.[] | select(.version | startswith($p))][0].version')"
    [ -n "$NODE_VER" ] && [ "$NODE_VER" != "null" ] || { echo "FEHLER: Keine Node.js-Version ${NODE_PREFIX}.x gefunden" >&2; exit 1; }
    echo "Installiere Node.js $NODE_VER"
    curl -fsSL "https://nodejs.org/dist/${NODE_VER}/node-${NODE_VER}-linux-${NODE_ARCH}.tar.xz" | tar -xJ --strip-components=1 -C /usr/local
fi
hash -r
if ! command -v npm >/dev/null 2>&1; then
    # Neuere Node.js-Pakete enthalten kein npm mehr: direkt aus der Registry installieren
    echo "npm fehlt im Node.js-Paket – installiere es aus der Registry"
    NPM_VER="$(curl -fsSL https://registry.npmjs.org/npm | jq -r --arg p "${NPM_PREFIX}." '[.versions | keys[] | select(startswith($p)) | select(test("^[0-9.]+$"))] | sort_by(split(".") | map(tonumber)) | last')"
    [ -n "$NPM_VER" ] && [ "$NPM_VER" != "null" ] || { echo "FEHLER: Keine npm-Version ${NPM_PREFIX}.x gefunden" >&2; exit 1; }
    install -d /usr/local/lib/node_modules/npm
    curl -fsSL "https://registry.npmjs.org/npm/-/npm-${NPM_VER}.tgz" | tar -xz --strip-components=1 -C /usr/local/lib/node_modules/npm
    ln -sf ../lib/node_modules/npm/bin/npm-cli.js /usr/local/bin/npm
    ln -sf ../lib/node_modules/npm/bin/npx-cli.js /usr/local/bin/npx
    hash -r
fi
if ! grep -q "^${NPM_PREFIX}\." < <(npm -v 2>/dev/null); then
    npm install -g "npm@${NPM_RANGE}"
fi
echo "node $(node -v), npm $(npm -v)"

log "PostgreSQL ${PG_VERSION}"
if ! dpkg -s "postgresql-${PG_VERSION}" >/dev/null 2>&1; then
    install -d /usr/share/postgresql-common/pgdg
    curl -fsSL https://www.postgresql.org/media/keys/ACCC4CF8.asc -o /usr/share/postgresql-common/pgdg/apt.postgresql.org.asc
    # shellcheck disable=SC1091
    echo "deb [signed-by=/usr/share/postgresql-common/pgdg/apt.postgresql.org.asc] https://apt.postgresql.org/pub/repos/apt $(. /etc/os-release; echo "$VERSION_CODENAME")-pgdg main" > /etc/apt/sources.list.d/pgdg.list
    apt-get update -qq
    apt-get install -y -qq "postgresql-${PG_VERSION}" >/dev/null
fi
systemctl enable --now postgresql >/dev/null 2>&1 || true

PUBLIC_URL="https://${PS_DOMAIN}"
AUTH_URL="https://${PS_AUTH_DOMAIN}"
COOKIE_DOMAIN="${PS_AUTH_DOMAIN#*.}"

if [ ! -f .env ]; then
    log ".env mit Zugangsdaten erzeugen"
    umask 077
    cat > .env <<ENV
# Von proxmox/ct-setup.sh erzeugt – enthält Geheimnisse, nicht ins Git einchecken.
DFM_WEBSOCKET_PORT=3200
DFM_HTTP_PORT=3201
DFM_HTTP_BACKEND_URL=${PUBLIC_URL}
DFM_HTTP_FRONTEND_URL=${PUBLIC_URL}
DFM_UPLOAD_LIMIT=200m
DFM_AUTO_DELETE_DAYS=30
DFM_USE_DB=true
DFM_DB_USER=planspiel
DFM_DB_PASSWORD=$(rand 16)
DFM_DB_NAME=planspiel
DFM_DB_HOST=127.0.0.1
DFM_DB_PORT=5432
DFM_AUTH_URL=${AUTH_URL}
DFM_AUTH_CLIENT_ID=planspiel
DFM_AUTH_CLIENT_SECRET=$(rand 24)
DFM_PARALLEL_EXERCISES_ENABLED=true
ENV
    umask 022
else
    log ".env existiert bereits – bleibt unverändert"
fi
DB_USER="$(env_get DFM_DB_USER)"; DB_PASS="$(env_get DFM_DB_PASSWORD)"; DB_NAME="$(env_get DFM_DB_NAME)"
OIDC_SECRET="$(env_get DFM_AUTH_CLIENT_SECRET)"

log "Datenbank anlegen"
pg() { runuser -u postgres -- psql -v ON_ERROR_STOP=1 "$@"; }
if ! grep -q 1 < <(pg -tAc "SELECT 1 FROM pg_roles WHERE rolname='${DB_USER}'"); then
    pg -c "CREATE ROLE \"${DB_USER}\" LOGIN"
fi
pg -c "ALTER ROLE \"${DB_USER}\" PASSWORD '${DB_PASS}'"
if ! grep -q 1 < <(pg -tAc "SELECT 1 FROM pg_database WHERE datname='${DB_NAME}'"); then
    pg -c "CREATE DATABASE \"${DB_NAME}\" OWNER \"${DB_USER}\""
fi

log "Authelia (Login) ${AUTHELIA_VERSION}"
if ! grep -q "v${AUTHELIA_VERSION}" < <(authelia --version 2>/dev/null); then
    AUTH_DIR="$(mktemp -d)"
    curl -fsSL "https://github.com/authelia/authelia/releases/download/v${AUTHELIA_VERSION}/authelia-v${AUTHELIA_VERSION}-linux-$(dpkg --print-architecture).tar.gz" | tar -xz -C "$AUTH_DIR" authelia
    install -m 0755 "$AUTH_DIR/authelia" /usr/local/bin/authelia
    rm -rf "$AUTH_DIR"
fi
authelia --version
getent passwd authelia >/dev/null || useradd --system --home-dir /var/lib/authelia --shell /usr/sbin/nologin authelia
install -d -o authelia -g authelia -m 750 /var/lib/authelia
install -d -o root -g authelia -m 750 /etc/authelia

if [ ! -f /etc/authelia/configuration.yml ]; then
    log "Authelia konfigurieren"
    PW_HASH="$(authelia crypto hash generate argon2 --password "$PS_ADMIN_PASS" | sed -n 's/^Digest: //p')"
    SECRET_HASH="$(authelia crypto hash generate pbkdf2 --variant sha512 --password "$OIDC_SECRET" | sed -n 's/^Digest: //p')"
    [ -n "$PW_HASH" ] && [ -n "$SECRET_HASH" ] || { echo "FEHLER: Authelia-Hash konnte nicht erzeugt werden" >&2; exit 1; }
    KEYDIR="$(mktemp -d)"
    authelia crypto pair rsa generate --bits 4096 --directory "$KEYDIR" >/dev/null
    PRIVATE_KEY="$(sed 's/^/                  /' "$KEYDIR/private.pem")"
    rm -rf "$KEYDIR"

    umask 027
    cat > /etc/authelia/users.yml <<USERS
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
    cat > /etc/authelia/configuration.yml <<CONF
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
        path: '/etc/authelia/users.yml'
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
        path: '/var/lib/authelia/db.sqlite3'
notifier:
    filesystem:
        filename: '/var/lib/authelia/notification.txt'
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
    chown root:authelia /etc/authelia/users.yml /etc/authelia/configuration.yml
    chmod 640 /etc/authelia/users.yml /etc/authelia/configuration.yml
else
    log "Authelia-Konfiguration existiert bereits – bleibt unverändert"
fi

log "Dienste einrichten"
cat > /etc/systemd/system/planspiel-authelia.service <<'UNIT'
[Unit]
Description=Authelia (Login für das Planspiel)
After=network-online.target
Wants=network-online.target

[Service]
User=authelia
Group=authelia
ExecStart=/usr/local/bin/authelia --config /etc/authelia/configuration.yml
Restart=always
RestartSec=5
NoNewPrivileges=true
PrivateTmp=true

[Install]
WantedBy=multi-user.target
UNIT
cat > /etc/systemd/system/planspiel.service <<'UNIT'
[Unit]
Description=Planspiel (Backend)
After=network-online.target postgresql.service
Wants=network-online.target
StartLimitIntervalSec=0

[Service]
WorkingDirectory=/opt/planspiel/backend
EnvironmentFile=/opt/planspiel/.env
Environment=NODE_ENV=production
ExecStartPre=/usr/bin/env NODE_ENV=migration /usr/local/bin/npm run migration:run
ExecStart=/usr/local/bin/node dist/src/index.js
Restart=always
RestartSec=10
NoNewPrivileges=true
PrivateTmp=true

[Install]
WantedBy=multi-user.target
UNIT
systemctl daemon-reload
systemctl enable --now planspiel-authelia >/dev/null 2>&1

log "Wartungs-Befehle installieren"
install -m 0755 proxmox/planspiel-update.sh /usr/local/bin/planspiel-update
install -m 0755 proxmox/planspiel-backup.sh /usr/local/bin/planspiel-backup
install -m 0755 proxmox/planspiel-build.sh /usr/local/bin/planspiel-build

log "Bauen und starten (der Build dauert 10-20 Minuten, braucht ca. 4-6 GB RAM)"
systemctl enable planspiel >/dev/null 2>&1
planspiel-build

log "Warte auf das Backend"
for _ in $(seq 1 36); do
    if grep -q ':3201 ' < <(ss -ltn); then ok=1; break; fi
    sleep 5
done
if [ -n "${ok:-}" ]; then
    echo "Backend läuft."
else
    echo "WARNUNG: Das Backend läuft noch nicht. Häufigste Ursache: DNS/NPM für ${PS_AUTH_DOMAIN} fehlt noch –"
    echo "         das Backend startet erst, wenn ${AUTH_URL} erreichbar ist (Neustart alle 10 s ist normal)."
    echo "         Prüfen: journalctl -u planspiel -f"
fi

rm -f "$ENV_FILE"
log "Fertig"
