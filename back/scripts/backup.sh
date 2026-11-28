#!/usr/bin/env bash
# Full database backup (schema + data) in compressed custom format.
# Usage: DATABASE_URL="postgresql://..." bash scripts/backup.sh [directory]
set -euo pipefail

: "${DATABASE_URL:?DATABASE_URL is required}"
DIR="${1:-backups}"
KEEP="${KEEP:-10}"          # number of backups to keep
mkdir -p "$DIR"
FILE="$DIR/eya-facture-$(date +%Y%m%d-%H%M%S).dump"

echo "→ Backing up to $FILE"
pg_dump "$DATABASE_URL" --format=custom --no-owner --no-privileges --file="$FILE"

# Check the archive is readable before deleting older ones.
pg_restore --list "$FILE" > /dev/null
echo "✔ Valid backup ($(du -h "$FILE" | cut -f1))"

# Rotation: keep only the $KEEP most recent.
ls -1t "$DIR"/eya-facture-*.dump 2>/dev/null | tail -n +"$((KEEP + 1))" | xargs -r rm -f
