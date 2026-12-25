#!/usr/bin/env bash
# Runs the checks CI runs, for every app this branch changes (committed or not,
# against origin/main). Run it before saying a change is done:
#
#   .github/scripts/verify.sh            # the apps that changed
#   .github/scripts/verify.sh mobile web # these apps, changed or not
set -euo pipefail
root="$(cd "$(dirname "$0")/../.." && pwd)"
cd "$root"

if [ $# -gt 0 ]; then
  apps=("$@")
else
  base="$(git merge-base HEAD origin/main 2>/dev/null || git rev-parse HEAD)"
  changed="$( (git diff --name-only "$base"; git diff --name-only; git ls-files --others --exclude-standard) | sort -u)"
  apps=()
  [ -n "$changed" ] || { echo "Nothing changed."; exit 0; }
  # Everything outside the other apps is read by the app's checks (prettier
  # formats the root docs and .github/, jest imports the Workers).
  grep -qvE '^apps/(web|app-studio)/' <<<"$changed" && apps+=(mobile)
  grep -q '^apps/web/' <<<"$changed" && apps+=(web)
  grep -q '^apps/app-studio/' <<<"$changed" && apps+=(app-studio)
  for worker in $(grep -oE '^apps/cloudflare/workers/[^/]+' <<<"$changed" | sort -u); do
    # A Worker this branch deletes has nothing left to check.
    if [ -f "$worker/package.json" ]; then apps+=("${worker#apps/cloudflare/}"); fi
  done
fi
[ ${#apps[@]} -eq 0 ] && { echo "Nothing changed."; exit 0; }

# A fresh worktree has no node_modules, and a symlinked one breaks the website.
deps() {
  local dir="$1"
  if [ -L "$dir/node_modules" ]; then rm "$dir/node_modules"; fi
  if [ ! -d "$root/node_modules" ] || [ ! -d "$dir/node_modules" ]; then
    pnpm install --frozen-lockfile --filter "./$dir..."
  fi
}

for app in "${apps[@]}"; do
  echo "== $app"
  case "$app" in
    mobile)
      deps apps/mobile
      # `pnpm run check`, with a cache for Prettier. The flags are here and not in
      # package.json because its scripts are part of the native fingerprint.
      (cd apps/mobile && pnpm run typecheck && pnpm run lint \
        && pnpm run format:check --cache --cache-strategy content --cache-location .expo/cache/prettier.json \
        && pnpm test --silent && ../../.github/scripts/check-fingerprint.sh) ;;
    web)
      deps apps/web
      (cd apps/web && pnpm run lint && pnpm test && node scripts/validate-messages.mjs \
        && pnpm run build && pnpm run typecheck) ;;
    app-studio)
      deps apps/app-studio
      (cd apps/app-studio && pnpm test && pnpm exec tsc --noEmit) ;;
    workers/*)
      deps "apps/cloudflare/$app"
      (cd "apps/cloudflare/$app" && pnpm run typecheck && pnpm run --if-present test) ;;
    *) echo "Unknown app: $app" >&2; exit 2 ;;
  esac
done
echo "All checks passed: ${apps[*]}"
