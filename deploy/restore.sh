#!/usr/bin/env bash
# Restore a database backup into a SCRATCH database to prove the backup works
# (do this quarterly), or into production with --into-production after an incident.
#   AGE_IDENTITY=/path/to/age-key.txt ./deploy/restore.sh /var/backups/munywele/db-nightly-....sql.gz.age
#   AGE_IDENTITY=... ./deploy/restore.sh <file> --into-production   (DESTRUCTIVE: replaces live data)
set -euo pipefail

cd "$(dirname "$0")/.."
FILE="${1:?usage: restore.sh <backup.sql.gz.age> [--into-production]}"
: "${AGE_IDENTITY:?set AGE_IDENTITY to the path of your age private key}"
COMPOSE=(docker compose --env-file .env.production -f deploy/docker-compose.prod.yml)

if [ "${2:-}" = "--into-production" ]; then
  read -r -p "This REPLACES the live database. Type 'replace' to continue: " ok
  [ "$ok" = "replace" ] || exit 1
  TARGET=munywele
  "${COMPOSE[@]}" stop web
  "${COMPOSE[@]}" exec -T db psql -U munywele -d postgres -c "drop database if exists $TARGET" -c "create database $TARGET owner munywele"
else
  TARGET=munywele_restore_check
  "${COMPOSE[@]}" exec -T db psql -U munywele -d postgres -c "drop database if exists $TARGET" -c "create database $TARGET owner munywele"
fi

age -d -i "$AGE_IDENTITY" "$FILE" | gunzip | "${COMPOSE[@]}" exec -T db psql -q -U munywele -d "$TARGET" -v ON_ERROR_STOP=1 >/dev/null

echo "Restored into '$TARGET'. Row counts:"
"${COMPOSE[@]}" exec -T db psql -U munywele -d "$TARGET" -tAc \
  "select 'pages', count(*) from pages union all select 'projects', count(*) from projects union all select 'subscribers', count(*) from subscribers"

if [ "$TARGET" = "munywele_restore_check" ]; then
  "${COMPOSE[@]}" exec -T db psql -U munywele -d postgres -c "drop database $TARGET" >/dev/null
  echo "Scratch database dropped. Backup is restorable."
else
  "${COMPOSE[@]}" up -d web
fi
