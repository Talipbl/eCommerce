#!/usr/bin/env bash
set -euo pipefail

: "${ACCEPT_EULA:=Y}"
: "${MSSQL_PID:=Express}"
: "${MSSQL_SA_PASSWORD:?MSSQL_SA_PASSWORD tanımlanmalı}"

export ACCEPT_EULA MSSQL_PID MSSQL_SA_PASSWORD
export ConnectionStrings__ECommerce="${ConnectionStrings__ECommerce:-Server=127.0.0.1,1433;Database=ECommerce;User Id=sa;Password=${MSSQL_SA_PASSWORD};TrustServerCertificate=True}"
export ECOMMERCE_CONNECTION="${ECOMMERCE_CONNECTION:-$ConnectionStrings__ECommerce}"

/opt/mssql/bin/sqlservr &
sql_pid=$!

api_pid=""
web_pid=""

shutdown() {
  for pid in "$web_pid" "$api_pid" "$sql_pid"; do
    if [ -n "$pid" ]; then
      kill -TERM "$pid" 2>/dev/null || true
    fi
  done
  wait 2>/dev/null || true
}
trap shutdown TERM INT

echo "SQL Server bekleniyor..."
ready=0
for _ in $(seq 1 60); do
  if /opt/mssql-tools18/bin/sqlcmd -S 127.0.0.1 -U sa -P "$MSSQL_SA_PASSWORD" -C -Q "SELECT 1" >/dev/null 2>&1; then
    ready=1
    break
  fi
  if ! kill -0 "$sql_pid" 2>/dev/null; then
    echo "SQL Server başlatılamadı." >&2
    exit 1
  fi
  sleep 2
done

if [ "$ready" -ne 1 ]; then
  echo "SQL Server zaman aşımına uğradı." >&2
  shutdown
  exit 1
fi

echo "Veritabanı migration'ları uygulanıyor..."
/app/efbundle --connection "$ConnectionStrings__ECommerce"

echo "API başlatılıyor (:8080)..."
dotnet /app/ECommerce.API.dll &
api_pid=$!

echo "Vitrin başlatılıyor (:${STOREFRONT_PORT:-3000})..."
PORT="${STOREFRONT_PORT:-3000}" HOSTNAME="0.0.0.0" node /app/storefront/server.js &
web_pid=$!

wait -n "$sql_pid" "$api_pid" "$web_pid"
status=$?
shutdown
exit "$status"
