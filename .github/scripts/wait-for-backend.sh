#!/usr/bin/env bash
# Waits until the Workers this commit ships with have deployed, so an
# over-the-air update never reaches a phone before the code it calls exists.
# Deploy the backend first, then the app. RiceCal's update job waits the same
# way (it also waits for its Supabase backend, which Money2Time does not have).
#
#   wait-for-backend.sh
#
# A store build took long enough that the order held by itself. An update is
# out in minutes, so an `ota` dispatch runs this before it looks anything up.
# It waits for a `cloudflare.yml` push run on main that succeeded (a dispatch
# of that workflow deploys nothing here, so it does not count) and includes the
# newest change to `apps/cloudflare` (Markdown aside, as cloudflare.yml's own
# path filter) or to that workflow at or before this commit: its deploy jobs
# apply each Worker's D1 schema and migrations and deploy every Worker that
# changed, the OTA Worker and its database among them, so that change is live.
#
# The run is found from GitHub Actions, not from this push's commits: the
# change may be in an earlier push whose own run cloudflare.yml queued behind
# another, behind a merge commit, or in the middle of a push the workflow ran
# only for the last commit of. Any successful run that includes it will do,
# including one newer than this commit: a later run that failed leaves the
# versions the earlier one deployed in place.
#
# It fails when every run that includes the change has failed or been cancelled
# and none is still going, when GitHub cannot be read five times in a row, and
# when the deadline passes. Whatever it cannot positively confirm, it does not
# report as deployed.
#
# Needs GH_TOKEN with `actions: read`, and the history up to this commit.
set -uo pipefail

timeout=${WAIT_TIMEOUT_SECONDS:-1800}
deadline=$(( $(date +%s) + timeout ))
repo="repos/$GITHUB_REPOSITORY"

# `glob` so `**/` also matches no folder, as cloudflare.yml's own filter does.
paths=(apps/cloudflare ':(exclude,glob)apps/cloudflare/**/*.md' .github/workflows/cloudflare.yml)
# The newest change on main's own line of commits: `--first-parent`, so a merge
# commit stands for the branch it merged, as the workflow saw it.
if ! change=$(git log -1 --first-parent --format=%H "$GITHUB_SHA" -- "${paths[@]}"); then
  echo "::error::Could not read the history of apps/cloudflare at $GITHUB_SHA."
  exit 1
fi
[ -n "$change" ] && echo "Newest change to apps/cloudflare or cloudflare.yml at or before ${GITHUB_SHA:0:7}: ${change:0:7}."

cache=$(mktemp -d)
trap 'rm -rf "$cache"' EXIT

# Every call to GitHub goes through here, in this shell (never inside `$(...)`,
# which would lose both the counter and the exit), and writes its answer to
# $answer. A failure returns 1; the fifth in a row ends the script.
api_failures=0
answer=""
api() {
  if answer=$(gh api "$@" 2> "$cache/err"); then
    api_failures=0
    return 0
  fi
  api_failures=$((api_failures + 1))
  if [ "$api_failures" -ge 5 ]; then
    echo "::error::Could not read GitHub's API five times in a row: $(tail -n 1 "$cache/err")"
    exit 1
  fi
  return 1
}

# Whether commit $1 includes the change: it is the change or a descendant of
# it. Asked of GitHub, since a run newer than this commit is not checked out,
# and remembered per commit once GitHub has answered. A comparison GitHub
# could not make reads as "no" this round and is asked again the next.
includes_change() {
  local sha=$1
  [ "$sha" = "$change" ] && return 0
  if [ ! -f "$cache/$sha" ]; then
    api "$repo/compare/$change...$sha" --jq '.status' || return 1
    printf '%s\n' "$answer" > "$cache/$sha"
  fi
  grep -qxE 'ahead|identical' "$cache/$sha"
}

# A run created before the change was committed cannot include it, so only
# later ones are compared.
[ -n "$change" ] && since=$(git log -1 --format=%ct "$change")

# Sets $cloudflare to ok, pending:<why> or failed:<why>.
cloudflare=""
check_cloudflare() {
  if ! api "$repo/actions/workflows/cloudflare.yml/runs?branch=main&per_page=50" \
    --jq ".workflow_runs[] | select(.event == \"push\")
          | select((.created_at | fromdateiso8601) >= $since)
          | [.head_sha, .status, (.conclusion // \"\")] | @tsv"; then
    cloudflare="pending:GitHub did not answer"
    return
  fi
  local runs=$answer sha status conclusion verdict=""
  local going="" ended=""
  while IFS=$'\t' read -r sha status conclusion; do
    [ -n "$sha" ] || continue
    includes_change "$sha" || continue
    if [ "$status" != completed ]; then
      going="cloudflare.yml on ${sha:0:7} is $status"
      continue
    fi
    if [ "$conclusion" = success ]; then
      verdict=ok
      break
    else
      [ -n "$ended" ] || ended="cloudflare.yml on ${sha:0:7}: $conclusion"
    fi
  done <<< "$runs"

  if [ "$verdict" = ok ]; then
    cloudflare=ok
  elif [ -n "$going" ]; then
    cloudflare="pending:$going"
  elif [ -n "$ended" ]; then
    cloudflare="failed:no run that includes ${change:0:7} succeeded (newest: $ended)"
  else
    cloudflare="pending:no cloudflare.yml run on main includes ${change:0:7} yet"
  fi
}

while :; do
  states=()
  if [ -n "$change" ]; then
    check_cloudflare
    states+=("Cloudflare=$cloudflare")
  fi
  if [ "${#states[@]}" -eq 0 ]; then
    echo "Nothing to wait for."
    exit 0
  fi

  done_count=0
  for state in "${states[@]}"; do
    case "${state#*=}" in
      ok) done_count=$((done_count + 1)) ;;
      pending:*) ;;
      failed:*)
        echo "::error::${state%%=*}: ${state#*=failed:}. Nothing that needs it goes out."
        exit 1
        ;;
      *)
        # Anything not recognised is not a confirmation.
        echo "::error::${state%%=*} gave no clear answer (${state#*=}), so nothing goes out."
        exit 1
        ;;
    esac
  done
  if [ "$done_count" -eq "${#states[@]}" ]; then
    printf 'Deployed: %s\n' "${states[*]}"
    exit 0
  fi
  if [ "$(date +%s)" -ge "$deadline" ]; then
    echo "::error::Still waiting after $timeout seconds: ${states[*]}"
    case "${states[*]}" in
      *"no cloudflare.yml run on main includes"*)
        echo "::error::GitHub may not have started cloudflare.yml for that change at all: its path filter reads only a push's first 300 files. Deploy the change with a new push that touches it, then re-run this job." ;;
    esac
    exit 1
  fi
  echo "Waiting: ${states[*]}"
  sleep 15
done
