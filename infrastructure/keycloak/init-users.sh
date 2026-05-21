#!/bin/sh
set -e

CONFIG_PATH="/tmp/kcadm.config"

echo ">>> Logging in..."
/opt/keycloak/bin/kcadm.sh config credentials \
  --server "$KEYCLOAK_URL" \
  --realm master \
  --user "$KEYCLOAK_ADMIN" \
  --password "$KEYCLOAK_ADMIN_PASSWORD" \
  --config "$CONFIG_PATH"

echo ">>> Creating realm..."
/opt/keycloak/bin/kcadm.sh create realms \
  --config "$CONFIG_PATH" \
  -s realm="$KEYCLOAK_REALM" \
  -s enabled=true \
  -s displayName="Automation Company Management System"

echo ">>> Creating client..."
/opt/keycloak/bin/kcadm.sh create clients \
  --config "$CONFIG_PATH" \
  -r "$KEYCLOAK_REALM" \
  -s clientId=automation-company-client \
  -s enabled=true \
  -s publicClient=true \
  -s 'redirectUris=["http://localhost:4200/*"]' \
  -s 'webOrigins=["http://localhost:4200"]'

echo ">>> INIT SCRIPT FINISHED"