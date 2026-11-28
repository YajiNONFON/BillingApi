#!/usr/bin/env bash
# Restores a backup file into a PostgreSQL database (e.g. Supabase).
# Accepted formats: .dump / .backup (pg_dump -Fc), .sql, .sql.gz
#
# Usage:
#   TARGET_DATABASE_URL="postgresql://..." bash scripts/restore.sh my-backup.dump
#
# ⚠ Replaces the content of the target database. The target must be EMPTY
#   (or disposable): a fresh Supabase project is perfect.
set -euo pipefail

FILE="${1:?Provide the backup file. Example: bash scripts/restore.sh backup.dump}"
: "${TARGET_DATABASE_URL:?TARGET_DATABASE_URL is required (URL of the NEW database)}"
[ -f "$FILE" ] || { echo "File not found: $FILE"; exit 1; }

if [ "${2:-}" != "--yes" ]; then
  host=$(echo "$TARGET_DATABASE_URL" | sed -E 's#.*@([^/:?]+).*#\1#')
  read -r -p "Restore '$FILE' into the database on '$host'? Existing data will be replaced. (yes/no) " ans
  [ "$ans" = "yes" ] || { echo "Cancelled."; exit 1; }
fi

# Format detection: a custom-format archive starts with "PGDMP".
magic=$(head -c 5 "$FILE" || true)
if [ "$magic" = "PGDMP" ]; then
  echo "→ Archive format (pg_restore)"
  pg_restore --dbname="$TARGET_DATABASE_URL" \
    --clean --if-exists --no-owner --no-privileges \
    --schema=public --exit-on-error "$FILE"
else
  echo "→ SQL format (psql)"
  reader=cat; case "$FILE" in *.gz) reader="gunzip -c";; esac
  # Strip lines that reassign owners that do not exist on Supabase.
  $reader "$FILE" \
    | grep -vE '^(ALTER .* OWNER TO|GRANT |REVOKE |COMMENT ON EXTENSION)' \
    | psql "$TARGET_DATABASE_URL" -v ON_ERROR_STOP=1 --single-transaction -q
fi

echo "→ Verification"
psql "$TARGET_DATABASE_URL" -At -c \
  "SELECT 'users: '||count(*) FROM users UNION ALL SELECT 'clients: '||count(*) FROM clients UNION ALL SELECT 'invoices: '||count(*) FROM invoices;" 2>/dev/null || true

cat <<'MSG'

✔ Restore complete.
Next step (applies newer migrations: admin roles, login history):
   DATABASE_URL="<same URL>" npx prisma migrate deploy
MSG
