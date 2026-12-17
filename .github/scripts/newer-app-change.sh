#!/usr/bin/env bash
# Whether main has moved past this run's commit with a change that can reach
# the app (anything outside NON_APP_PATHS), so that a newer run ships this
# commit's changes too and this one should not ship over it.
#
# Exit 0: main has a newer app change (listed on stdout). 1: it does not.
# 2: the comparison could not be made. Needs GITHUB_SHA and NON_APP_PATHS.
#
# Only 1 says it is safe to go ahead, so every other failure (a missing input,
# a fetch, diff or grep error) must exit 2, never 1.
set -uo pipefail
if [ -z "${GITHUB_SHA:-}" ] || [ -z "${NON_APP_PATHS:-}" ]; then
  echo "GITHUB_SHA and NON_APP_PATHS are required." >&2
  exit 2
fi
changed=$(mktemp)
# core.quotePath=false: git otherwise prints a non-ASCII path quoted ("apps/web/\346..."),
# which no NON_APP_PATHS prefix matches, so it would count as an app change.
if ! git fetch --quiet --depth=1 --filter=blob:none origin main 2>/dev/null \
  || ! git -c core.quotePath=false diff --name-only --no-renames "$GITHUB_SHA" FETCH_HEAD > "$changed" 2>/dev/null; then
  echo "Could not compare $GITHUB_SHA with main." >&2
  exit 2
fi
rc=0
grep -vE "$NON_APP_PATHS" "$changed" || rc=$?
case $rc in
  0)
    echo "main ($(git rev-parse --short FETCH_HEAD)) has newer app changes (above)." >&2
    exit 0
    ;;
  1) exit 1 ;;
  *)
    echo "Could not filter the changed paths (grep exited $rc)." >&2
    exit 2
    ;;
esac
