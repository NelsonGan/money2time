#!/usr/bin/env bash
# money2time's record of submitted store builds per native fingerprint, in the
# OTA database's `money2time_store_builds` table (README: OTA updates; schema in
# apps/cloudflare/d1/ota/migrations/1000_money2time_store_builds.sql).
#
#   ota-store-builds.sh has <ios|android> <fingerprint>
#       exit 0 when a submitted store build has that fingerprint, 1 when none
#       does, 2 when the database could not be asked.
#   ota-store-builds.sh record <ios|android> <fingerprint> <app version> <build number> <commit>
#   ota-store-builds.sh latest
#       one line per platform with a recorded build, "<platform> <app version>
#       <commit>" of its newest one, for the weekly store build (what changed
#       since); exit 2 when the database could not be asked.
#   ota-store-builds.sh versions
#       every recorded store version, one a line, for the next version
#       (store-version.sh takes the highest); exit 2 as above.
#
# Needs HOT_UPDATER_CLOUDFLARE_API_TOKEN (D1 edit). Talks to the D1 HTTP API with
# curl, so it needs neither wrangler nor the app's node_modules.
set -uo pipefail

ACCOUNT_ID=1807480618facf8aedfbbe714a0707b7
DATABASE_ID=c3611d82-06dc-4cfb-a8ca-4b25fca940e3
# Exit 2, never 1: for `has`, 1 would read as "no store build has it".
[ -n "${HOT_UPDATER_CLOUDFLARE_API_TOKEN:-}" ] || {
  echo "HOT_UPDATER_CLOUDFLARE_API_TOKEN is not set, so the OTA database cannot be asked." >&2
  exit 2
}

query() { # <sql> <params JSON array> -> the first statement's rows as JSON
  local body response
  body=$(jq -nc --arg sql "$1" --argjson params "$2" '{sql: $sql, params: $params}')
  response=$(curl -sS --fail-with-body --max-time 20 --retry 2 \
    -H "Authorization: Bearer $HOT_UPDATER_CLOUDFLARE_API_TOKEN" \
    -H 'Content-Type: application/json' \
    -d "$body" \
    "https://api.cloudflare.com/client/v4/accounts/$ACCOUNT_ID/d1/database/$DATABASE_ID/query") || {
    echo "D1 query failed: $(jq -c '.errors // .' <<<"$response" 2>/dev/null || echo "$response")" >&2
    return 1
  }
  jq -e '.success == true' <<<"$response" >/dev/null || {
    echo "D1 query failed: $(jq -c '.errors' <<<"$response")" >&2
    return 1
  }
  jq -c '.result[0].results' <<<"$response"
}

valid() { # <platform> <fingerprint>
  [[ "$1" =~ ^(ios|android)$ ]] && [[ "$2" =~ ^[0-9a-f]{64}$ ]] || {
    echo "Expected a platform (ios|android) and a 64-hex fingerprint, got '$1' '$2'." >&2
    exit 2
  }
}

case "${1:-}" in
  has)
    valid "${2:-}" "${3:-}"
    rows=$(query 'SELECT app_version, build_number, git_commit FROM money2time_store_builds WHERE platform = ? AND fingerprint_hash = ?' \
      "$(jq -nc --arg p "$2" --arg f "$3" '[$p, $f]')") || exit 2
    if [ "$(jq 'length' <<<"$rows")" -gt 0 ]; then
      jq -r '.[0] | "Store build \(.app_version // "?") (\(.build_number // "?")) from \(.git_commit[0:7])"' <<<"$rows" >&2
      exit 0
    fi
    exit 1
    ;;
  record)
    valid "${2:-}" "${3:-}"
    query 'INSERT INTO money2time_store_builds (platform, fingerprint_hash, app_version, build_number, git_commit, registered_at_ms)
           VALUES (?, ?, ?, ?, ?, ?)
           ON CONFLICT (platform, fingerprint_hash) DO UPDATE SET
             app_version = excluded.app_version, build_number = excluded.build_number,
             git_commit = excluded.git_commit, registered_at_ms = excluded.registered_at_ms
           -- A re-run of an older registration never replaces a newer build.
           WHERE money2time_store_builds.build_number IS NULL
             OR CAST(excluded.build_number AS INTEGER) >= CAST(money2time_store_builds.build_number AS INTEGER)' \
      "$(jq -nc --arg p "$2" --arg f "$3" --arg v "${4:-}" --arg b "${5:-}" --arg c "${6:?commit}" \
        --argjson t "$(($(date +%s) * 1000))" '[$p, $f, (if $v == "" then null else $v end), (if $b == "" then null else $b end), $c, $t]')" >/dev/null || exit 2
    echo "Recorded the $2 store build ${4:-?} (${5:-?}) with fingerprint $3." >&2
    ;;
  latest)
    rows=$(query 'SELECT platform, app_version, git_commit FROM money2time_store_builds s
                  WHERE registered_at_ms = (SELECT MAX(registered_at_ms) FROM money2time_store_builds WHERE platform = s.platform)
                  ORDER BY platform' '[]') || exit 2
    jq -r '.[] | "\(.platform) \(.app_version // "-") \(.git_commit)"' <<<"$rows"
    ;;
  versions)
    rows=$(query 'SELECT DISTINCT app_version FROM money2time_store_builds WHERE app_version IS NOT NULL' '[]') || exit 2
    jq -r '.[].app_version' <<<"$rows"
    ;;
  *)
    echo "usage: $0 has <ios|android> <fingerprint> | latest | versions | record <ios|android> <fingerprint> <version> <build> <commit>" >&2
    exit 2
    ;;
esac
