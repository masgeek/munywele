#!/usr/bin/env bash
# Encrypted backup of the database and uploaded media.
#   ./deploy/backup.sh [label]      label defaults to "nightly"
#
# Encryption uses `age` with a PUBLIC key, so no decryption secret lives on the server.
# Keep the matching private key somewhere else (password manager, offline).
# Required in .env.production:  BACKUP_AGE_RECIPIENT=age1...
# Optional (off-site copy):     BACKUP_RCLONE_REMOTE=remote:bucket/munywele   (rclone configured on the host)
# Optional:                     BACKUP_KEEP_DAYS=14   (local retention, default 14)
set -euo pipefail

cd "$(dirname "$0")/.."
set -a; . ./.env.production; set +a
: "${BACKUP_AGE_RECIPIENT:?set BACKUP_AGE_RECIPIENT in .env.production}"

LABEL="${1:-nightly}"
DEST="${BACKUP_DIR:-/var/backups/munywele}"
STAMP="$(date -u +%Y%m%dT%H%M%SZ)"
COMPOSE=(docker compose --env-file .env.production -f deploy/docker-compose.prod.yml)
umask 077
mkdir -p "$DEST"

DB_FILE="$DEST/db-$LABEL-$STAMP.sql.gz.age"
MEDIA_FILE="$DEST/media-$LABEL-$STAMP.tar.gz.age"

"${COMPOSE[@]}" exec -T db pg_dump -U munywele -d munywele --no-owner \
  | gzip | age -r "$BACKUP_AGE_RECIPIENT" -o "$DB_FILE"

"${COMPOSE[@]}" exec -T web tar -czf - -C /app/public media 2>/dev/null \
  | age -r "$BACKUP_AGE_RECIPIENT" -o "$MEDIA_FILE" || echo "No media to back up yet"

echo "Wrote $DB_FILE"

if [ -n "${BACKUP_RCLONE_REMOTE:-}" ]; then
  rclone copy "$DB_FILE" "$BACKUP_RCLONE_REMOTE"
  [ -s "$MEDIA_FILE" ] && rclone copy "$MEDIA_FILE" "$BACKUP_RCLONE_REMOTE"
  echo "Copied off-site to $BACKUP_RCLONE_REMOTE"
else
  echo "WARNING: BACKUP_RCLONE_REMOTE is not set: backups exist only on this server" >&2
fi

find "$DEST" -type f -name '*.age' -mtime +"${BACKUP_KEEP_DAYS:-14}" -delete
