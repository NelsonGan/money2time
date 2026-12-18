#!/usr/bin/env bash
# The version the next store build gets (README: OTA updates): the higher of
# version.json's (the lowest the next build may have, raised by hand in a pull
# request for a minor or major release) and the newest recorded store build's
# with its patch raised by one. So every store build gets a new version, and
# the weekly one bumps the patch: 1.10.4 -> 1.10.5.
#
#   store-version.sh <version.json's version> [recorded store version]...
#
# Recorded versions that are "-" (none recorded) are ignored. Prints the
# version; exits 1 on a version that is not MAJOR.MINOR.PATCH.
set -euo pipefail
floor="${1:?usage: $0 <version.json version> [recorded version]...}"
shift
valid() { [[ "$1" =~ ^(0|[1-9][0-9]*)\.(0|[1-9][0-9]*)\.(0|[1-9][0-9]*)$ ]]; }
valid "$floor" || { echo "::error::version.json's version must be MAJOR.MINOR.PATCH (got \"$floor\")." >&2; exit 1; }

newest=""
for v in "$@"; do
  [ "$v" = - ] && continue
  valid "$v" || { echo "::error::A recorded store build has the version \"$v\", which is not MAJOR.MINOR.PATCH." >&2; exit 1; }
  if [ -z "$newest" ] || [ "$(printf '%s\n%s\n' "$newest" "$v" | sort -t. -k1,1n -k2,2n -k3,3n | tail -n 1)" = "$v" ]; then
    newest=$v
  fi
done

next=$floor
if [ -n "$newest" ]; then
  IFS=. read -r major minor patch <<< "$newest"
  bumped="$major.$minor.$((patch + 1))"
  next=$(printf '%s\n%s\n' "$floor" "$bumped" | sort -t. -k1,1n -k2,2n -k3,3n | tail -n 1)
fi
echo "$next"
