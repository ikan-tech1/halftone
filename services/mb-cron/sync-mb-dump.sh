#!/usr/bin/env bash
# MusicBrainz weekly dump → Postgres sync.
#
# Acceptance gate #5 (BUILD_PLAN.md):
#   "MusicBrainz mirror is queryable: ISRC lookup returns MBID in < 50ms."
#
# This script:
#   1. Downloads the latest MusicBrainz mbdump-subset (ISRC + recording tables only).
#   2. Loads into Postgres via COPY.
#   3. Creates/refreshes the isrc_lookup index.
#
# Run via cron (weekly, Sunday 03:00 UTC):
#   0 3 * * 0 /opt/mb-cron/sync-mb-dump.sh >> /var/log/mb-sync.log 2>&1
#
# Or via fly machine cron (services/mb-cron/fly.toml) which schedules this as a
# once-weekly ephemeral machine.
#
# Dependencies:
#   - curl, wget, bzip2/xz
#   - psql (client only, not full Postgres install)
#   - $MB_DATABASE_URL   — postgres connection string (set as Fly secret)
#
# MusicBrainz data license: CC0 (recordings, ISRCs, MBIDs) — no attribution required.
# Full DB dumps: https://data.metabrainz.org/pub/musicbrainz/data/fullexport/
# Subset: We only download mbdump.tar.bz2 (recordings + ISRCs) to minimise download size.

set -euo pipefail

MB_DUMP_BASE="${MB_DUMP_BASE:-https://data.metabrainz.org/pub/musicbrainz/data/fullexport}"
DB_URL="${MB_DATABASE_URL:?MB_DATABASE_URL must be set}"
WORK_DIR="${WORK_DIR:-/tmp/mb-sync}"

echo "[mb-sync] Starting at $(date -u '+%Y-%m-%dT%H:%M:%SZ')"

# ---------------------------------------------------------------------------
# 1. Find the latest dump timestamp
# ---------------------------------------------------------------------------
mkdir -p "$WORK_DIR"
LATEST_URL="$MB_DUMP_BASE/LATEST"
LATEST=$(curl -fsSL "$LATEST_URL")
echo "[mb-sync] Latest dump: $LATEST"

DUMP_DIR="$MB_DUMP_BASE/$LATEST"

# ---------------------------------------------------------------------------
# 2. Download only the tables we need (ISRC + recording)
# ---------------------------------------------------------------------------
# mbdump/isrc               — isrc → recording_id mapping
# mbdump/recording          — recording_id → gid (MBID) + name
# mbdump/artist_credit      — artist_credit_id → name
#
# We skip the full 30 GB dump and only grab the subset.
TABLES=("isrc" "recording" "artist_credit")
for table in "${TABLES[@]}"; do
  DEST="$WORK_DIR/$table.txt"
  if [[ ! -f "$DEST" ]]; then
    echo "[mb-sync] Downloading $table..."
    curl -fsSL "$DUMP_DIR/mbdump/$table" -o "$DEST"
  else
    echo "[mb-sync] $table already cached, skipping download."
  fi
done

# ---------------------------------------------------------------------------
# 3. Create schema and load tables
# ---------------------------------------------------------------------------
echo "[mb-sync] Creating schema..."
psql "$DB_URL" <<'SQL'
CREATE SCHEMA IF NOT EXISTS mb;

CREATE TABLE IF NOT EXISTS mb.recording (
  id         BIGINT PRIMARY KEY,
  gid        UUID NOT NULL,         -- MBID
  name       TEXT NOT NULL,
  length     INT,                   -- duration in ms
  artist_credit BIGINT
);

CREATE TABLE IF NOT EXISTS mb.isrc (
  id           BIGINT PRIMARY KEY,
  recording_id BIGINT NOT NULL REFERENCES mb.recording(id),
  isrc         CHAR(12) NOT NULL
);

CREATE TABLE IF NOT EXISTS mb.artist_credit (
  id   BIGINT PRIMARY KEY,
  name TEXT NOT NULL
);

-- Truncate before reload (idempotent weekly sync)
TRUNCATE mb.isrc, mb.recording, mb.artist_credit RESTART IDENTITY CASCADE;
SQL

echo "[mb-sync] Loading artist_credit..."
psql "$DB_URL" -c "\COPY mb.artist_credit (id, name) FROM '$WORK_DIR/artist_credit.txt' WITH (FORMAT text, NULL '\\N')"

echo "[mb-sync] Loading recording..."
# MusicBrainz recording TSV columns: id, gid, name, artist_credit, length, ...
# We only import the columns we need.
psql "$DB_URL" -c "\COPY mb.recording (id, gid, name, artist_credit, length) FROM '$WORK_DIR/recording.txt' WITH (FORMAT text, NULL '\\N')"

echo "[mb-sync] Loading isrc..."
# isrc TSV columns: id, recording, isrc, source, edits_pending
psql "$DB_URL" -c "\COPY mb.isrc (id, recording_id, isrc) FROM '$WORK_DIR/isrc.txt' WITH (FORMAT text, NULL '\\N')"

# ---------------------------------------------------------------------------
# 4. Create indexes for fast lookup
# ---------------------------------------------------------------------------
echo "[mb-sync] Creating indexes..."
psql "$DB_URL" <<'SQL'
CREATE INDEX IF NOT EXISTS mb_isrc_isrc_idx ON mb.isrc (isrc);
CREATE INDEX IF NOT EXISTS mb_recording_gid_idx ON mb.recording (gid);

-- Convenience view: ISRC → MBID + name + artist
CREATE OR REPLACE VIEW mb.isrc_lookup AS
SELECT
  i.isrc,
  r.gid::text AS mbid,
  r.name      AS title,
  ac.name     AS artist,
  r.length    AS duration_ms
FROM mb.isrc i
JOIN mb.recording r     ON r.id = i.recording_id
LEFT JOIN mb.artist_credit ac ON ac.id = r.artist_credit;
SQL

echo "[mb-sync] Cleaning up..."
rm -f "$WORK_DIR"/*.txt

echo "[mb-sync] Done at $(date -u '+%Y-%m-%dT%H:%M:%SZ')"
