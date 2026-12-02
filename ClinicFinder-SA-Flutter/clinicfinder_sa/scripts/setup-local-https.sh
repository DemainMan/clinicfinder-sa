#!/usr/bin/env bash
set -euo pipefail

# Generates locally-trusted HTTPS certificates for Pop!_OS / Ubuntu Linux + Google Chrome
if ! command -v mkcert >/dev/null 2>&1; then
  echo "Installing mkcert and libnss3-tools (required so Chrome trusts local HTTPS)..."
  sudo apt update && sudo apt install -y libnss3-tools mkcert
fi

mkcert -install
mkdir -p certs
mkcert -cert-file certs/localhost.pem -key-file certs/localhost-key.pem localhost 127.0.0.1 ::1
echo "Local HTTPS certificates ready in certs/ (git-ignored)."
echo "Now launch Flutter Web over real HTTPS:"
echo "flutter run -d chrome --web-port=8443 --web-tls-cert-path=certs/localhost.pem --web-tls-cert-key-path=certs/localhost-key.pem --dart-define-from-file=.env.json"
