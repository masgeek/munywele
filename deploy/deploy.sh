#!/usr/bin/env bash
# Deploy the current checkout to this server. Run from the repo root on the VPS:
#   ./deploy/deploy.sh
# Needs Docker with the compose plugin and a filled-in .env (see .env.production.example).
set -euo pipefail

cd "$(dirname "$0")/.."
COMPOSE=(docker compose)

[ -f .env ] || { echo "Missing .env (copy .env.production.example to .env)"; exit 1; }

echo "==> Updating source"
git fetch --quiet origin main
git merge --ff-only origin/main

echo "==> Starting database"
"${COMPOSE[@]}" up -d --wait db

# Back up before anything changes the schema. Skipped on the very first deploy.
if "${COMPOSE[@]}" exec -T db sh -c 'psql -U "$POSTGRES_USER" -d "$POSTGRES_DB" -tAc "select to_regclass(\$\$public.payload_migrations\$\$)"' | grep -q payload_migrations; then
  echo "==> Pre-deploy backup"
  ./deploy/backup.sh pre-deploy
fi

echo "==> Building images"
"${COMPOSE[@]}" build

echo "==> Migrating and restarting"
"${COMPOSE[@]}" up -d

echo "==> Waiting for health check"
for _ in $(seq 1 30); do
  if curl -fsS http://127.0.0.1:3000/healthz >/dev/null 2>&1; then
    echo "Deployed: $(git rev-parse --short HEAD)"
    docker image prune -f >/dev/null
    exit 0
  fi
  sleep 2
done

echo "Health check failed. Recent logs:" >&2
"${COMPOSE[@]}" logs --tail=50 web >&2
exit 1
