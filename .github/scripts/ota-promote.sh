#!/usr/bin/env bash
# Copies this commit's beta bundle to production, an hour after the merge
# sent it to beta (deploy.yml's `promote`, after `soak`; README: OTA updates).
# Production gets the same signed bundle TestFlight has been running, at 100%,
# not a new build.
#
#   ota-promote.sh <ios android|ios|android>
#
# Run from apps/mobile with GITHUB_SHA, NON_APP_PATHS, the OTA server's D1
# token and the whole history (without blobs). For each platform it promotes
# only when every one of these holds, and otherwise skips with a notice:
#
#   1. production has never had this commit's bundle. One that was promoted
#      and then disabled was rolled back on purpose, and is not sent again.
#      And production's newest release is not a disabled one: after a
#      rollback (ota.yml `disable`), every newer merge still holds the code
#      that was rolled back unless it reverted it, which cannot be told from
#      here, so promotion stops until someone promotes a fix by hand (ota.yml
#      `promote`), which puts an enabled release on top again.
#   2. this commit's bundle is on beta and still enabled. Disabling it on beta
#      during the hour (ota.yml) is how to stop it reaching production.
#   3. main has no newer app change on the same native fingerprint. That
#      change's own run reaches beta after this one and promotes an hour after
#      that, with this commit's code in it, or without it when it reverted
#      this commit. So two merges within the hour send production one update,
#      and a merge reverted within the hour never reaches production.
#      A newer change with another fingerprint (a native change) cannot reach
#      the store builds this bundle is for, so it does not count.
#   4. ota-pending.sh, on production, says to send: nothing newer is out there
#      and this commit's bundle is not already.
#
# Fails, sending nothing more, when a lookup fails: it never guesses.
#
# Agents: never run this unless the user asked for that promotion in the
# conversation (AGENTS.md).
set -euo pipefail
: "${GITHUB_SHA:?}" "${NON_APP_PATHS:?}"
platforms="${1:?usage: $0 <ios android|ios|android>}"
sha7=${GITHUB_SHA::7}

hu() { pnpm exec hot-updater "$@"; }

# The newest 100 releases of a channel and platform, as JSON. This commit's
# beta release is at most hours old, so it is among them.
releases() { # <channel> <platform>
  local out
  if ! out=$(hu bundle list -c "$1" -p "$2" --limit 100 --json) || ! jq -e 'type == "array"' <<< "$out" > /dev/null; then
    echo "::error::Could not list the $2 releases on $1." >&2
    return 1
  fi
  printf '%s\n' "$out"
}

# This commit's release in a list, newest first, as "<id> <enabled>", or
# nothing. A release names its commit at the end of its message, "(<sha7>)".
this_commit() { # <releases JSON>
  jq -r --arg tail "($sha7)" '
    [.[] | select((.message // "") | endswith($tail))] | first
    | if . == null then "" else "\(.id) \(.enabled == true or .enabled == 1)" end' <<< "$1"
}

if ! git fetch --quiet --filter=blob:none origin main \
  || ! git merge-base --is-ancestor "$GITHUB_SHA" origin/main; then
  echo "::error::Could not read main, or ${sha7} is not on it, so this run cannot tell whether a newer merge replaces it." >&2
  exit 1
fi
if ! newer=$(git rev-list --first-parent "$GITHUB_SHA..origin/main"); then
  echo "::error::Could not list main's commits after ${sha7}." >&2
  exit 1
fi

# The newest commit on main after this one that changes the app and keeps
# this platform's fingerprint (fingerprint.json, which Checks keeps current),
# or nothing. Squash merges, so each first-parent commit is one merge.
newer_same_fingerprint() { # <platform>
  local own commit files fingerprint
  own=$(git show "$GITHUB_SHA:apps/mobile/fingerprint.json" | jq -er ".$1.hash") || return 1
  for commit in $newer; do
    files=$(git -c core.quotePath=false diff --name-only --no-renames "$commit^1" "$commit") || return 1
    [ -n "$files" ] || continue
    grep -qvE "$NON_APP_PATHS" <<< "$files" || continue
    fingerprint=$(git show "$commit:apps/mobile/fingerprint.json" 2>/dev/null | jq -r ".$1.hash // empty") || fingerprint=""
    if [ "$fingerprint" = "$own" ]; then
      echo "$commit"
      return 0
    fi
  done
  return 0
}

candidates=()
promotions=() # "<platform> <beta release id>"
for p in $platforms; do
  production=$(releases production "$p") || exit 1
  read -r id _ <<< "$(this_commit "$production")"
  if [ -n "$id" ]; then
    echo "::notice::$p: production already had this commit's bundle ($id), so it is not promoted again. If it is disabled, that was a rollback, which stands." >&2
    continue
  fi
  # The releases above the newest enabled one, all disabled: a rollback.
  rolled_back=$(jq -r 'reduce .[] as $r ({done: false, ids: []};
      if .done then . elif ($r.enabled == true or $r.enabled == 1) then .done = true
      else .ids += [$r.id] end) | .ids | join(", ")' <<< "$production")
  if [ -n "$rolled_back" ]; then
    echo "::warning::$p: production was rolled back ($rolled_back disabled), and this commit may still hold that code, so it is not promoted. Once a fix is on beta, promote it with ota.yml (action promote); automatic promotion resumes after it (README: OTA updates)." >&2
    continue
  fi

  beta=$(releases beta "$p") || exit 1
  read -r id enabled <<< "$(this_commit "$beta")"
  if [ -z "$id" ]; then
    echo "::notice::$p: this commit has no bundle on beta, so there is nothing to promote." >&2
    continue
  fi
  if [ "$enabled" != true ]; then
    echo "::notice::$p: this commit's beta bundle ($id) was disabled, so it is not promoted." >&2
    continue
  fi

  if ! replaced_by=$(newer_same_fingerprint "$p"); then
    echo "::error::Could not compare ${sha7} with main's newer commits for $p." >&2
    exit 1
  fi
  if [ -n "$replaced_by" ]; then
    echo "::notice::$p: main has a newer app change on the same fingerprint (${replaced_by::7}). Its own run promotes it an hour after it reaches beta, so this one is not promoted." >&2
    continue
  fi

  candidates+=("$p")
  promotions+=("$p $id")
done

[ "${#candidates[@]}" -gt 0 ] || exit 0

pending=$(CHANNEL=production ROLLOUT=100 ON_NEWER=skip "$(dirname "$0")/ota-pending.sh" "${candidates[*]}")
for entry in "${promotions[@]}"; do
  read -r p id <<< "$entry"
  case " $pending " in *" $p "*) ;; *) continue ;; esac
  echo "Promoting the $p beta bundle $id to production." >&2
  hu bundle promote "$id" -t production -a copy -y
  if [ -n "${GITHUB_STEP_SUMMARY:-}" ]; then
    echo "### $p: beta bundle $id promoted to production (100%)" >> "$GITHUB_STEP_SUMMARY"
  fi
done
