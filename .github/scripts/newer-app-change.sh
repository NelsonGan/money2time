#!/usr/bin/env bash
# Whether main has moved past this run's commit with a change that can reach
# the app (anything outside NON_APP_PATHS), so that a newer run ships this
# commit's changes too and this one should not ship over it.
#
# Exit 0: main has a newer app change (listed on stdout). 1: it does not.
# 2: the comparison could not be made. Needs GITHUB_SHA and NON_APP_PATHS.
set -uo pipefail
: "${GITHUB_SHA:?}" "${NON_APP_PATHS:?}"
changed=$(mktemp)
if ! git fetch --quiet --depth=1 --filter=blob:none origin main 2>/dev/null \
  || ! git diff --name-only --no-renames "$GITHUB_SHA" FETCH_HEAD > "$changed" 2>/dev/null; then
  echo "Could not compare $GITHUB_SHA with main." >&2
  exit 2
fi
if grep -vE "$NON_APP_PATHS" "$changed"; then
  echo "main ($(git rev-parse --short FETCH_HEAD)) has newer app changes (above)." >&2
  exit 0
fi
exit 1
