#!/usr/bin/env bash
# Prints main's commit when it holds an app change this one does not, and nothing when it
# holds none. Usage: newer-app-change.sh <commit on main>
#
# EAS gives every build the next build number, so building an older commit after a newer one
# puts older code on top in TestFlight and Google Play. The newer merge's own run builds the
# app. A later merge that cannot change the app (NON_APP_PATHS in deploy.yml) builds nothing,
# so it does not count.
#
# Compared with git rather than GitHub's API, which lists 300 files at most. A failed lookup
# fails, rather than reading as "nothing newer".
set -euo pipefail
sha=${1:?usage: newer-app-change.sh <commit>}
# CI checks out one commit. The two file lists are enough.
shallow=()
[ "$(git rev-parse --is-shallow-repository)" = false ] || shallow=(--depth=1 --filter=blob:none)
git fetch --quiet --no-tags ${shallow[@]+"${shallow[@]}"} origin main
main=$(git rev-parse FETCH_HEAD)
[ "$sha" != "$main" ] || exit 0
git cat-file -e "$sha^{commit}" 2> /dev/null \
  || git fetch --quiet --no-tags ${shallow[@]+"${shallow[@]}"} origin "$sha"
non_app=$(sed -n "s/^  NON_APP_PATHS: '\(.*\)'\$/\1/p" "$(dirname "$0")/../workflows/deploy.yml")
: "${non_app:?NON_APP_PATHS not found in deploy.yml}"
files=$(git -c core.quotePath=false diff --name-only --no-renames "$sha" "$main")
app=$(sed '/^$/d' <<< "$files" | grep -vE "$non_app" || [ $? -eq 1 ])
[ -z "$app" ] || echo "$main"
