#!/usr/bin/env bash
# Genera dist_keycloak/penalmind-login.jar dentro de Docker, para no instalar
# Java ni Maven en la máquina. Compila en una copia dentro del contenedor (los
# binarios nativos de Windows no sirven allí) con los tokens de packages/ui, que
# el tema importa, y al final deja el JAR en login/dist_keycloak.
set -euo pipefail

cd "$(dirname "$0")/.."
# pwd -W da la ruta de Windows que espera Docker Desktop desde Git Bash.
raiz="$(pwd -W 2>/dev/null || pwd)"

MSYS_NO_PATHCONV=1 docker run --rm -v "$raiz:/repo" -w /trabajo node:24-bookworm bash -c '
    set -e
    apt-get update -qq && apt-get install -y -qq maven >/dev/null
    mkdir -p login packages/ui/src
    cp /repo/packages/ui/src/tokens.css packages/ui/src/
    tar -C /repo/login --exclude=node_modules --exclude=dist --exclude=dist_keycloak -cf - . | tar -xf - -C login
    cd login
    npm ci --no-audit --no-fund
    npm run build-keycloak-theme
    mkdir -p /repo/login/dist_keycloak
    cp dist_keycloak/penalmind-login.jar /repo/login/dist_keycloak/
'
