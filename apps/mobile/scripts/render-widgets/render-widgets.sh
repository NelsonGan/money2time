#!/bin/bash
# Draws the iPhone widgets on this Mac from their real sources, in light, dark
# and tinted, in a few seconds: to see a change without a build or a simulator.
#
#   scripts/render-widgets/render-widgets.sh [out folder] [snapshot.json] [--small|--ipad]
#
# It shows plugins/widgets/sample.json unless given a snapshot of your own, such
# as the "snapshot" value in the App Group's settings. --small draws them at an
# iPhone SE's sizes and --ipad at an iPad mini's, where a layout runs out of room
# first.
set -euo pipefail
mobile=$(cd "$(dirname "$0")/../.." && pwd)
out=${1:-/tmp/money2time-widgets}
snapshot=${2:-$mobile/plugins/widgets/sample.json}
# Paths are given from where this was called, before moving to the app's folder.
[[ $out = /* ]] || out=$PWD/$out
[[ $snapshot = /* ]] || snapshot=$PWD/$snapshot
cd "$mobile"
work=$(mktemp -d)
trap 'rm -rf "$work"' EXIT
mkdir -p "$out" "$work/pictures"

node -e '
  const images = require("./plugins/widgets/images");
  for (const [name, asset] of Object.entries(images)) {
    require("fs").copyFileSync(asset, `${process.argv[1]}/${name}`);
  }' "$work/pictures"
echo 'let sampleSnapshotJSON = ""' > "$work/WidgetSample.swift"

# All but the bundle, which only an extension can have.
find plugins/widgets/ios -name '*.swift' ! -name WidgetBundle.swift -print0 |
  xargs -0 swiftc -swift-version 5 -Onone -o "$work/render" \
    "$work/WidgetSample.swift" scripts/render-widgets/main.swift
"$work/render" "$snapshot" "$work/pictures" "$out" "${3:-}"
