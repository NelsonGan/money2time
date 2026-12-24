#!/usr/bin/env bash
# Prints the platforms this commit's update should still be sent to on one
# channel, and refuses one that would be wrong to send. Run by Production · Plan
# and by the beta deploy right before it uploads (as "Re-run failed jobs" on
# that job does not run Plan again), and by ota-promote.sh before it copies a
# beta bundle to production. RiceCal's is the same.
#
#   ota-pending.sh <ios android|ios|android>
#
# Run from apps/mobile with the OTA server's D1 credentials, ROLLOUT and
# GITHUB_SHA set, and the history fetched. CHANNEL is the channel (default
# production). Reads only.
#
# Per platform it looks at the newest enabled release on CHANNEL for this
# commit's native fingerprint (fingerprint.json at GITHUB_SHA), the one the
# store builds this update is for get, whose message ends in its commit's
# "(<sha7>)" as ota-deploy.sh writes it (a promoted release keeps its message).
# A newer release on another fingerprint (after a native change) reaches other
# store builds only, so it neither replaces nor blocks this one:
#
#   none, or an older commit this one descends from   send
#   this commit, at this rollout                       skip: already sent, so
#                                                      a repeat sends nothing
#   this commit, at another rollout                    refuse: that is
#                                                      `bundle update`'s job
#   a commit this one does not descend from            refuse: a newer update
#                                                      is out, and this would
#                                                      take phones back. With
#                                                      ON_NEWER=skip (the runs a
#                                                      merge starts), skip it
#                                                      instead: two merges'
#                                                      runs can finish out of
#                                                      order, and the newer
#                                                      update stands
#   no commit in the message                           refuse: not CI's, so its
#                                                      order is unknown
#
# Refusals fail the run with what to do instead. A disabled release does not
# count, so a commit whose update was rolled back can be sent again on purpose
# (ota-promote.sh never does that by itself). A lookup that fails fails the run
# too, rather than read as "nothing sent" and send twice.
set -euo pipefail

case "${ROLLOUT:-}" in
  [1-9] | [1-9][0-9] | 100) ;;
  *) echo "::error::rollout must be a whole number from 1 to 100 (got \"${ROLLOUT:-}\")." >&2; exit 1 ;;
esac

channel=${CHANNEL:-production}
case "$channel" in production | beta) ;; *) echo "::error::CHANNEL must be production or beta (got \"$channel\")." >&2; exit 1 ;; esac

# One page of a channel's releases as JSON. HotUpdater creates a channel with
# its first deploy and refuses to list one it has not got ("No channel named
# beta."), which here means nothing was sent: an empty list. Any other failure
# stays a failure.
list_page() { # <platform> [--cursor <id>]
  local out err status=0
  err=$(mktemp)
  out=$(pnpm exec hot-updater bundle list -c "$channel" -p "$@" --limit 100 --json 2> "$err") || status=$?
  if [ "$status" -ne 0 ] && printf '%s\n%s\n' "$out" "$(cat "$err")" | grep -qF "No channel named $channel"; then
    out='[]' status=0
  fi
  [ "$status" -eq 0 ] || cat "$err" >&2
  rm -f "$err"
  [ "$status" -eq 0 ] && printf '%s\n' "$out"
}

pending=()
for p in $1; do
  # The native build this commit's update is for.
  if ! fingerprint=$(git show "$GITHUB_SHA:apps/mobile/fingerprint.json" | jq -er ".$p.hash"); then
    echo "::error::Could not read the $p fingerprint of ${GITHUB_SHA::7}, so this run cannot tell which releases its phones get." >&2
    exit 1
  fi

  # The newest enabled release on that fingerprint, as "<id> <rollout cohorts of 1000> <commit>",
  # or nothing. The list is newest first (release ids are time-ordered), a
  # page at a time, so an enabled release behind a hundred disabled ones is
  # still found. <commit> is the "(<sha7>)" the whole message ends with, or
  # "-" when it ends with none.
  newest="" cursor=() pages=0
  while :; do
    if ! releases=$(list_page "$p" ${cursor[@]+"${cursor[@]}"}); then
      echo "::error::Could not list the $p releases on $channel, so this run cannot tell what phones already have." >&2
      exit 1
    fi
    # A release without a fingerprint fails the run rather than be skipped,
    # since skipping it could send older code over it.
    if ! answer=$(jq -er --arg fp "$fingerprint" '
        if type != "array" then error("not a list")
        elif any(.[]; (.fingerprint_hash | type) != "string") then error("a release has no fingerprint")
        else
          ([.[] | select((.enabled == true or .enabled == 1) and .fingerprint_hash == $fp)] | first
           | if . == null then "" else
               "\(.id) \(.rollout_cohort_count) \(([(.message // "") | capture("\\((?<sha>[0-9a-f]{7})\\)\\z")][0].sha) // "-")"
             end)
          + "|" + (if length < 100 then "" else .[-1].id end)
        end' <<< "$releases"); then
      echo "::error::The $p release list was not a list: $releases" >&2
      exit 1
    fi
    # One line, "<newest>|<id to continue after>", either part possibly empty.
    IFS='|' read -r newest last <<< "$answer"
    [ -z "$newest" ] && [ -n "$last" ] || break
    pages=$((pages + 1))
    if [ "$pages" -ge 50 ]; then
      echo "::error::No enabled $p release on $channel in the newest 5,000, so this run stops rather than read on." >&2
      exit 1
    fi
    cursor=(--cursor "$last")
  done
  if [ -z "$newest" ]; then
    pending+=("$p")
    continue
  fi
  read -r id cohorts sent <<< "$newest"
  if [ "$sent" = - ]; then
    echo "::error::The $p update phones get on $channel ($id) was not sent by CI (its message names no commit), so this run cannot tell whether it is newer than this commit. Disable it or send this one by hand (README: OTA updates)." >&2
    exit 1
  fi
  if [ "$sent" = "${GITHUB_SHA::7}" ]; then
    if [ "$cohorts" = "$((ROLLOUT * 10))" ]; then
      echo "::notice::$p already has this commit's update on $channel ($id at $ROLLOUT%), so it is not sent again." >&2
      continue
    fi
    echo "::error::$p already has this commit's update on $channel ($id) at $((cohorts / 10))%, not the $ROLLOUT% asked for. Sending it again would be a new download for every phone: change the rollout of $id with ota.yml instead (README: OTA updates)." >&2
    exit 1
  fi
  if ! commit=$(git rev-parse --quiet --verify "$sent^{commit}") \
      || ! git merge-base --is-ancestor "$commit" "$GITHUB_SHA"; then
    if [ "${ON_NEWER:-fail}" = skip ] && [ -n "$commit" ] && git merge-base --is-ancestor "$GITHUB_SHA" "$commit"; then
      echo "::notice::The $p update on $channel ($id) is from $sent, which already includes this commit (${GITHUB_SHA::7}), so this one is not sent." >&2
      continue
    fi
    echo "::error::The $p update phones get on $channel ($id) is from $sent, which this commit (${GITHUB_SHA::7}) does not include, so sending this one would take them back to older code. Dispatch the newest main instead." >&2
    exit 1
  fi
  pending+=("$p")
done
echo "${pending[*]-}"
