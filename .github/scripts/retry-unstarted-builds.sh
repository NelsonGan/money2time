#!/usr/bin/env bash
# Starts a store build again when GitHub never gave it a machine. Usage:
# retry-unstarted-builds.sh <run id of a finished CI / CD run>
#
# GitHub gives up on a job no hosted runner picks up within 15 minutes and
# reports it as cancelled, with no runner and no steps, so nothing of it ran and
# nothing reached a store. That is the only case this retries: a build that
# failed, or that a person cancelled after it started, stays as it is.
#
# A commit is retried only while no later one on main changes the app. EAS gives
# every build the next build number, so building it again after that would put
# older code above a newer build in TestFlight. A later push that cannot change
# the app (NON_APP_PATHS in deploy.yml) builds nothing, so it does not count.
#
# Needs GH_TOKEN with `actions: write`. DRY_RUN=1 says what it would do.
set -euo pipefail
run=${1:?usage: retry-unstarted-builds.sh <run id>}
repo="repos/$GITHUB_REPOSITORY"
# Each try waits 15 minutes or more for a machine, so this is about two hours.
max_attempts=8

read -r sha event attempt < <(gh api "$repo/actions/runs/$run" --jq '[.head_sha, .event, .run_attempt] | @tsv')
if [ "$event" != push ]; then echo "Run $run is not a push to main ($event)."; exit 0; fi

job=$(gh api "$repo/actions/runs/$run/jobs?filter=latest&per_page=100" --jq '
  [.jobs[] | select((.name | startswith("Production · App ("))
    and .conclusion == "cancelled" and (.runner_id // 0) == 0 and (.steps | length) == 0)][0].id // empty')
if [ -z "$job" ]; then echo "Every store build of run $run got a machine; nothing to retry."; exit 0; fi

# A person who cancels a run while a build still waits for a machine leaves the
# same trace, so GitHub's own message has to be there too.
if ! gh api "$repo/check-runs/$job/annotations" --jq '.[].message' | grep -q 'not acquired by Runner'; then
  echo "Job $job was cancelled by hand; not retried."
  exit 0
fi
if [ "$attempt" -ge "$max_attempts" ]; then
  echo "::warning::Run $run has been tried $attempt times and GitHub still had no machine for its store build. Re-run its failed jobs later."
  exit 0
fi
main=$(gh api "$repo/commits/main" --jq .sha)
if [ "$sha" != "$main" ]; then
  non_app=$(sed -n "s/^  NON_APP_PATHS: '\(.*\)'\$/\1/p" "$(dirname "$0")/../workflows/deploy.yml")
  : "${non_app:?NON_APP_PATHS not found in deploy.yml}"
  # GitHub lists at most 300 files, so a full list counts as an app change.
  files=$(gh api "$repo/compare/$sha...$main" --jq '
    if (.files | length) >= 300 then "more than GitHub lists" else .files[] | .filename, (.previous_filename // empty) end')
  app=$(sed '/^$/d' <<< "$files" | grep -vE "$non_app" || [ $? -eq 1 ])
  if [ -n "$app" ]; then
    echo "main has moved on from ${sha:0:7} to ${main:0:7}, whose own run builds the app; not retried."
    exit 0
  fi
fi

echo "::notice::GitHub never started the store build of ${sha:0:7} (run $run); starting it again."
[ -n "${DRY_RUN:-}" ] || gh api --method POST "$repo/actions/jobs/$job/rerun" > /dev/null
