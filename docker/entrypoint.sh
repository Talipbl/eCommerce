#!/usr/bin/env bash
set -euo pipefail

dotnet /app/ECommerce.API.dll &
api_pid=$!

PORT="${STOREFRONT_PORT:-3000}" HOSTNAME="0.0.0.0" node /app/storefront/server.js &
web_pid=$!

shutdown() {
  kill -TERM "$api_pid" "$web_pid" 2>/dev/null || true
  wait "$api_pid" "$web_pid" 2>/dev/null || true
}
trap shutdown TERM INT

wait -n "$api_pid" "$web_pid"
status=$?
shutdown
exit "$status"
